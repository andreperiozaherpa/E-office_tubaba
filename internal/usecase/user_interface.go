package usecase

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"gorm.io/gorm"
)

type UserRepository interface {
	FindAll(ctx context.Context, page, limit int) ([]entity.User, int64, error)
	FindByID(ctx context.Context, id string) (*entity.User, error)
	FindByUsername(ctx context.Context, username string) (*entity.User, error)
	FindByIdentifier(ctx context.Context, identifier string) (*entity.User, error)
	Create(ctx context.Context, user *entity.User) error
	Update(ctx context.Context, user *entity.User) error
	Delete(ctx context.Context, id string) error
	WithTx(tx *gorm.DB) UserRepository
}

type PlacementRepository interface {
	FindByID(ctx context.Context, id string) (*entity.UserPlacement, error)
	FindAllByUserID(ctx context.Context, userID string) ([]entity.UserPlacement, error)
	FindCurrentByUserID(ctx context.Context, userID string) (*entity.UserPlacement, error)
	Create(ctx context.Context, placement *entity.UserPlacement) error
	Update(ctx context.Context, placement *entity.UserPlacement) error
	WithTx(tx *gorm.DB) PlacementRepository
}

type UserUsecase interface {
	List(ctx context.Context, page, limit int) ([]entity.User, int64, error)
	GetByID(ctx context.Context, id string) (*entity.User, error)
	Create(ctx context.Context, user *entity.User, password string) error
	Update(ctx context.Context, user *entity.User) error
	Delete(ctx context.Context, id string) error
	UpdateFCMToken(ctx context.Context, userID string, token string) error
	GetPlacementHistory(ctx context.Context, userID string) ([]entity.UserPlacement, error)
	PlaceUser(ctx context.Context, placement *entity.UserPlacement) error
	UpdatePlacement(ctx context.Context, placement *entity.UserPlacement) error
	ActivatePlacement(ctx context.Context, userID, placementID string) error
}
