package usecase

import (
	"context"
	"fmt"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/pkg/utils"
)

type mailDistributionUsecase struct {
	incomingRepo IncomingLetterRepository
	dispRepo     DispositionRepository
	outgoingRepo OutgoingLetterRepository
	userRepo     UserRepository
	notifService utils.NotificationService
}

func NewMailDistributionUsecase(
	incoming IncomingLetterRepository,
	disp DispositionRepository,
	outgoing OutgoingLetterRepository,
	user UserRepository,
	notif utils.NotificationService,
) MailDistributionUsecase {
	return &mailDistributionUsecase{
		incomingRepo: incoming,
		dispRepo:     disp,
		outgoingRepo: outgoing,
		userRepo:     user,
		notifService: notif,
	}
}

func (u *mailDistributionUsecase) ListIncoming(ctx context.Context, page, limit int) ([]entity.IncomingLetter, int64, error) {
	return u.incomingRepo.FindAll(ctx, page, limit)
}

func (u *mailDistributionUsecase) RegisterLetter(ctx context.Context, letter *entity.IncomingLetter) error {
	letter.ID = utils.NewUUID()
	if letter.Status == "" {
		letter.Status = "registered"
	}
	return u.incomingRepo.Create(ctx, letter)
}

func (u *mailDistributionUsecase) DeleteIncoming(ctx context.Context, id string) error {
	return u.incomingRepo.Delete(ctx, id)
}

func (u *mailDistributionUsecase) ProcessDisposition(ctx context.Context, letterID string, disp *entity.Disposition) error {
	// 1. Verifikasi surat masuk ada
	letter, err := u.incomingRepo.FindByID(ctx, letterID)
	if err != nil {
		return err
	}

	// 2. Simpan disposisi (asumsi 'disp' sudah diisi oleh handler: Oleh, Kepada, Instruksi, Catatan, Tanggal)
	disp.ID = utils.NewUUID()
	disp.LetterID = letterID
	if err := u.dispRepo.Create(ctx, disp); err != nil {
		return err
	}

	// 3. Update status surat (opsional, misal jadi 'dispositioned')
	letter.Status = "dispositioned"
	u.incomingRepo.Update(ctx, letter)

	// 4. Kirim Notifikasi ke setiap penerima (Kepada)
	// Kita berasumsi 'Kepada' berisi ID User
	for _, userID := range disp.Kepada {
		recipient, err := u.userRepo.FindByID(ctx, userID)
		if err == nil && recipient.FCMToken != nil {
			title := "Disposisi Baru"
			body := fmt.Sprintf("Anda menerima instruksi baru untuk surat: %s", letter.Perihal)
			data := map[string]string{
				"type":      "disposition",
				"letter_id": letterID,
			}
			// Jalankan asinkron agar tidak menghambat response HTTP
			go u.notifService.SendPushNotification(context.Background(), *recipient.FCMToken, title, body, data)
		}
	}

	return nil
}

func (u *mailDistributionUsecase) ListOutgoing(ctx context.Context, page, limit int) ([]entity.OutgoingLetter, int64, error) {
	return u.outgoingRepo.FindAll(ctx, page, limit)
}

func (u *mailDistributionUsecase) DistributeLetter(ctx context.Context, letterID string, targetOpdIDs []string) error {
	// Implementasi distribusi surat ke OPD (misal update status atau salin metadata)
	letter, err := u.outgoingRepo.FindByID(ctx, letterID)
	if err != nil {
		return err
	}
	letter.StatusDistribusi = "completed"
	// Simpan penerima ke field Penerima (JSON)
	letter.Penerima = targetOpdIDs
	return u.outgoingRepo.Update(ctx, letter)
}
