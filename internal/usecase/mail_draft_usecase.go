package usecase

import (
	"context"
	"errors"
	"log"
	"time"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/pkg/utils"
	"gorm.io/gorm"
)

type mailDraftUsecase struct {
	draftRepo     DraftSuratRepository
	stepRepo      WorkflowStepRepository
	templateRepo  WorkflowTemplateRepository
	userRepo      UserRepository
	outgoingRepo  OutgoingLetterRepository
	assignmentRepo ParafAssignmentRepository
	db            *gorm.DB // Diperlukan untuk transaksi
}

func NewMailDraftUsecase(
	dr DraftSuratRepository,
	sr WorkflowStepRepository,
	tr WorkflowTemplateRepository,
	ur UserRepository,
	or OutgoingLetterRepository,
	ar ParafAssignmentRepository,
	db *gorm.DB,
) MailDraftUsecase {
	return &mailDraftUsecase{
		draftRepo:      dr,
		stepRepo:       sr,
		templateRepo:   tr,
		userRepo:       ur,
		outgoingRepo:   or,
		assignmentRepo: ar,
		db:             db,
	}
}

func (u *mailDraftUsecase) List(ctx context.Context, page, limit int) ([]entity.DraftSurat, int64, error) {
	return u.draftRepo.FindAll(ctx, page, limit)
}

func (u *mailDraftUsecase) GetByID(ctx context.Context, id string) (*entity.DraftSurat, error) {
	return u.draftRepo.FindByID(ctx, id)
}

func (u *mailDraftUsecase) Create(ctx context.Context, draft *entity.DraftSurat) error {
	draft.ID = utils.NewUUID()
	draft.Status = entity.DraftStatusDraft
	if draft.Tanggal == "" {
		draft.Tanggal = time.Now().Format("2006-01-02")
	}
	if draft.Kategori == "" {
		draft.Kategori = "DINAS" // Default kategori
	}
	return u.draftRepo.Create(ctx, draft)
}

func (u *mailDraftUsecase) Update(ctx context.Context, draft *entity.DraftSurat) error {
	return u.draftRepo.Update(ctx, draft)
}

func (u *mailDraftUsecase) Delete(ctx context.Context, id string) error {
	return u.draftRepo.Delete(ctx, id)
}

// AssignUntukParaf menyimpan pengaturan pejabat untuk draft.
func (u *mailDraftUsecase) AssignUntukParaf(ctx context.Context, draftID string, assignments []entity.ParafAssignment) error {
	return u.db.Transaction(func(tx *gorm.DB) error {
		// Hapus assignment lama
		if err := u.assignmentRepo.DeleteByDraftID(ctx, draftID); err != nil {
			return err
		}

		// Siapkan data baru
		for i := range assignments {
			assignments[i].ID = utils.NewUUID()
			assignments[i].DraftID = draftID
		}

		// Simpan batch
		return u.assignmentRepo.CreateBatch(ctx, assignments)
	})
}

// GetAssignments mengambil daftar pejabat yang ditugaskan untuk draft ini.
func (u *mailDraftUsecase) GetAssignments(ctx context.Context, draftID string) ([]entity.ParafAssignment, error) {
	return u.assignmentRepo.FindByDraftID(ctx, draftID)
}

// SubmitForReview memulai alur workflow dari draf.
func (u *mailDraftUsecase) SubmitForReview(ctx context.Context, draftID string) error {
	return u.db.Transaction(func(tx *gorm.DB) error {
		// 1. Ambil draf
		draft, err := u.draftRepo.FindByID(ctx, draftID)
		if err != nil {
			return err
		}

		if draft.Status != entity.DraftStatusDraft && draft.Status != entity.DraftStatusRevision {
			return errors.New("hanya draf baru atau draf revisi yang bisa diajukan")
		}

		// 2. Ambil template alur
		template, err := u.templateRepo.FindByID(ctx, draft.TemplateID)
		if err != nil {
			return errors.New("template alur tidak ditemukan")
		}

		// 3. Ambil assignment (siapa orangnya)
		assignments, err := u.assignmentRepo.FindByDraftID(ctx, draftID)
		if err != nil {
			return errors.New("gagal mengambil assignment paraf")
		}

		// Map assignment berdasarkan urutan
		assignMap := make(map[int]string)
		for _, a := range assignments {
			assignMap[a.Urutan] = a.UserID
		}

		// Validate bahwa semua level template punya assignment
		for _, level := range template.Levels {
			if _, ok := assignMap[level.Urutan]; !ok {
				return errors.New("assignment belum lengkap untuk semua level template")
			}
		}

		// 4. Hapus workflow lama jika ada (re-submit)
		if err := u.stepRepo.DeleteByDraftID(ctx, draftID); err != nil {
			return err
		}

		// 5. Generate workflow steps menggabungkan template + assignment
		var firstUserName string
		for i, level := range template.Levels {
			assignedUserID := assignMap[level.Urutan]

			step := entity.WorkflowStep{
				ID:      utils.NewUUID(),
				DraftID: draftID,
				UserID:  assignedUserID,
				Name:    level.RoleName, // Harusnya nama role dari template
				Role:    level.Type,
				Urutan:  level.Urutan,
				Status:  entity.ParafStatusPending,
				IsTTE:   level.Type == "tte", 
			}

			// Aktifkan langkah pertama
			if i == 0 {
				step.Status = entity.ParafStatusActive
				
				usr, _ := u.userRepo.FindByID(ctx, assignedUserID)
				if usr != nil {
					firstUserName = usr.Name
				}
			}

			if err := u.stepRepo.Create(ctx, &step); err != nil {
				return err
			}
		}

		// 6. Update status draf
		draft.Status = entity.DraftStatusInReview
		if firstUserName != "" {
			draft.PosisiSaatIni = firstUserName
		}
		draft.Progress = 0
		return u.draftRepo.Update(ctx, draft)
	})
}

// ReviewDraft menangani tindakan pejabat (Approve/Revise).
func (u *mailDraftUsecase) ReviewDraft(ctx context.Context, draftID string, action string, note *string, points []string) error {
	return u.db.Transaction(func(tx *gorm.DB) error {
		// 1. Ambil langkah aktif untuk draft ini
		steps, err := u.stepRepo.FindByDraftID(ctx, draftID)
		if err != nil {
			return err
		}

		var currentStep *entity.WorkflowStep
		var nextStep *entity.WorkflowStep
		for i := range steps {
			if steps[i].Status == entity.ParafStatusActive {
				currentStep = &steps[i]
				if i+1 < len(steps) {
					nextStep = &steps[i+1]
				}
				break
			}
		}
		if currentStep == nil {
			return errors.New("tidak ada langkah aktif untuk draf ini")
		}

		// 2. Eksekusi tindakan
		switch action {
		case "APPROVE":
			currentStep.Status = entity.ParafStatusApproved
			now := time.Now()
			currentStep.ActionAt = &now
			currentStep.InstructionPoints = points
			
			if nextStep != nil {
				nextStep.Status = entity.ParafStatusActive
				if err := u.stepRepo.Update(ctx, nextStep); err != nil {
					return err
				}
				
				// Update posisi draf
				draft, _ := u.draftRepo.FindByID(ctx, draftID)
				draft.PosisiSaatIni = nextStep.User.Name
				u.draftRepo.Update(ctx, draft)
			} else {
				// Ini adalah langkah terakhir
				draft, _ := u.draftRepo.FindByID(ctx, draftID)
				draft.Status = entity.DraftStatusSigned
				draft.PosisiSaatIni = "Selesai (TTE)"
				u.draftRepo.Update(ctx, draft)
				
				// Generate Outgoing Letter (Auto)
				if err := u.generateOutgoingLetter(ctx, draft); err != nil {
					log.Printf("❌ [WORKFLOW] Gagal generate surat keluar: %v", err)
					return err
				}
				log.Printf("✅ [WORKFLOW] Berhasil generate surat keluar untuk draf: %s", draftID)
			}
			return u.stepRepo.Update(ctx, currentStep)

		case "REVISE":
			currentStep.Status = entity.ParafStatusRevision
			draft, _ := u.draftRepo.FindByID(ctx, draftID)
			draft.Status = entity.DraftStatusRevision
			draft.PosisiSaatIni = "Kembali ke Pembuat (Revisi)"
			u.draftRepo.Update(ctx, draft)
			return u.stepRepo.Update(ctx, currentStep)

		default:
			return errors.New("tindakan tidak dikenal")
		}
	})
}

func (u *mailDraftUsecase) SignDocument(ctx context.Context, draftID string, signedFileURL string) error {
	// Implementasi TTE akan memanggil ReviewDraft dengan action APPROVE setelah file ditandatangani
	return u.ReviewDraft(ctx, draftID, "APPROVE", nil, nil)
}

func (u *mailDraftUsecase) generateOutgoingLetter(ctx context.Context, draft *entity.DraftSurat) error {
	outgoing := &entity.OutgoingLetter{
		ID:               utils.NewUUID(),
		DraftID:          &draft.ID,
		NoSurat:          draft.NomorSurat,
		Perihal:          draft.Perihal,
		TglTTE:           time.Now().Format("2006-01-02"),
		Penandatangan:    draft.PosisiSaatIni,
		Penerima:         utils.JSONArray{}, // Initialize empty to avoid null issues
	}
	if draft.FileURL != nil {
		outgoing.FileURL = *draft.FileURL
	}
	return u.outgoingRepo.Create(ctx, outgoing)
}
