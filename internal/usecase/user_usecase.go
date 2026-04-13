package usecase

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/pkg/utils"
	"gorm.io/gorm"
)

type userUsecase struct {
	userRepo      UserRepository
	placementRepo PlacementRepository
	db            *gorm.DB
}

// NewUserUsecase menciptakan instance baru dari UserUsecase.
func NewUserUsecase(repo UserRepository, pr PlacementRepository, db *gorm.DB) UserUsecase {
	return &userUsecase{
		userRepo:      repo,
		placementRepo: pr,
		db:            db,
	}
}

func (u *userUsecase) List(ctx context.Context, page, limit int) ([]entity.User, int64, error) {
	return u.userRepo.FindAll(ctx, page, limit)
}

func (u *userUsecase) GetByID(ctx context.Context, id string) (*entity.User, error) {
	return u.userRepo.FindByID(ctx, id)
}

func (u *userUsecase) Create(ctx context.Context, user *entity.User, password string) error {
	// 1. Generate ID
	user.ID = utils.NewUUID()

	// 2. Hash Password
	hashed, err := utils.HashPassword(password)
	if err != nil {
		return err
	}
	user.PasswordHash = hashed

	// 3. Simpan ke DB
	return u.userRepo.Create(ctx, user)
}

func (u *userUsecase) Update(ctx context.Context, user *entity.User) error {
	// Note: Update ini berasumsi data parsial sudah di-bind di handler.
	// Kita tidak mengupdate password di sini (ada usecase khusus ganti password biasanya).
	return u.userRepo.Update(ctx, user)
}

func (u *userUsecase) Delete(ctx context.Context, id string) error {
	return u.userRepo.Delete(ctx, id)
}

func (u *userUsecase) UpdateFCMToken(ctx context.Context, userID string, token string) error {
	user, err := u.userRepo.FindByID(ctx, userID)
	if err != nil {
		return err
	}
	user.FCMToken = &token
	return u.userRepo.Update(ctx, user)
}

func (u *userUsecase) GetPlacementHistory(ctx context.Context, userID string) ([]entity.UserPlacement, error) {
	return u.placementRepo.FindAllByUserID(ctx, userID)
}

func (u *userUsecase) PlaceUser(ctx context.Context, placement *entity.UserPlacement) error {
	return u.db.Transaction(func(tx *gorm.DB) error {
		// 0. Use transactional repos
		userRepo := u.userRepo.WithTx(tx)
		placementRepo := u.placementRepo.WithTx(tx)

		// 1. Validasi User
		user, err := userRepo.FindByID(ctx, placement.UserID)
		if err != nil {
			return err
		}

		// 2. Tutup Penempatan Aktif Sebelumnya (jika ada)
		current, _ := placementRepo.FindCurrentByUserID(ctx, placement.UserID)
		if current != nil {
			current.IsCurrent = false
			if err := placementRepo.Update(ctx, current); err != nil {
				return err
			}
		}

		// 3. Simpan Penempatan Baru
		placement.ID = utils.NewUUID()
		placement.IsCurrent = true
		if err := placementRepo.Create(ctx, placement); err != nil {
			return err
		}

		// 4. Update data Current di table Users
		user.OpdID = placement.OpdID
		user.JabatanID = placement.JabatanID
		user.PangkatID = placement.PangkatID
		user.UptdID = placement.UptdID

		// Clear associations to force GORM to update Foreign Keys
		user.OPD = nil
		user.Position = nil
		user.Rank = nil
		user.UPTD = nil

		return userRepo.Update(ctx, user)
	})
}

func (u *userUsecase) UpdatePlacement(ctx context.Context, placement *entity.UserPlacement) error {
	// 1. Update placement record
	if err := u.placementRepo.Update(ctx, placement); err != nil {
		return err
	}

	// 2. Jika ini penempatan aktif, update data di table users
	if placement.IsCurrent {
		user, err := u.userRepo.FindByID(ctx, placement.UserID)
		if err != nil {
			return err
		}

		user.OpdID = placement.OpdID
		user.JabatanID = placement.JabatanID
		user.PangkatID = placement.PangkatID
		user.UptdID = placement.UptdID

		// Clear associations to force GORM to update Foreign Keys
		user.OPD = nil
		user.Position = nil
		user.Rank = nil
		user.UPTD = nil

		return u.userRepo.Update(ctx, user)
	}

	return nil
}

func (u *userUsecase) ActivatePlacement(ctx context.Context, userID, placementID string) error {
	return u.db.Transaction(func(tx *gorm.DB) error {
		// 0. Use transactional repos
		userRepo := u.userRepo.WithTx(tx)
		placementRepo := u.placementRepo.WithTx(tx)

		// 1. Validasi User
		user, err := userRepo.FindByID(ctx, userID)
		if err != nil {
			return err
		}

		// 2. Fetch target placement
		target, err := placementRepo.FindByID(ctx, placementID)
		if err != nil {
			return err
		}

		// 3. Deactivate current active placement (if any)
		current, _ := placementRepo.FindCurrentByUserID(ctx, userID)
		if current != nil {
			if current.ID != target.ID {
				current.IsCurrent = false
				if err := placementRepo.Update(ctx, current); err != nil {
					return err
				}
			}
		}

		// 4. Activate target placement
		target.IsCurrent = true
		if err := placementRepo.Update(ctx, target); err != nil {
			return err
		}

		// 5. Sync User Profile
		user.OpdID = target.OpdID
		user.JabatanID = target.JabatanID
		user.PangkatID = target.PangkatID
		user.UptdID = target.UptdID

		// Clear associations to force GORM to update Foreign Keys
		user.OPD = nil
		user.Position = nil
		user.Rank = nil
		user.UPTD = nil

		return userRepo.Update(ctx, user)
	})
}
