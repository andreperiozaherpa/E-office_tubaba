package mysql

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"gorm.io/gorm"
)

type placementRepo struct {
	db *gorm.DB
}

func NewPlacementRepository(db *gorm.DB) usecase.PlacementRepository {
	return &placementRepo{db: db}
}

func (r *placementRepo) FindByID(ctx context.Context, id string) (*entity.UserPlacement, error) {
	var placement entity.UserPlacement
	err := r.db.WithContext(ctx).First(&placement, "id = ?", id).Error
	if err != nil {
		return nil, err
	}
	return &placement, nil
}

func (r *placementRepo) FindAllByUserID(ctx context.Context, userID string) ([]entity.UserPlacement, error) {
	var placements []entity.UserPlacement
	err := r.db.WithContext(ctx).
		Preload("OPD").
		Preload("UPTD").
		Preload("Position").
		Preload("Rank").
		Where("user_id = ?", userID).
		Order("sk_jabatan_tmt desc").
		Find(&placements).Error
	return placements, err
}

func (r *placementRepo) FindCurrentByUserID(ctx context.Context, userID string) (*entity.UserPlacement, error) {
	var placement entity.UserPlacement
	err := r.db.WithContext(ctx).
		Where("user_id = ? AND is_current = ?", userID, true).
		First(&placement).Error
	if err != nil {
		return nil, err
	}
	return &placement, nil
}

func (r *placementRepo) Create(ctx context.Context, placement *entity.UserPlacement) error {
	return r.db.WithContext(ctx).Create(placement).Error
}

func (r *placementRepo) Update(ctx context.Context, placement *entity.UserPlacement) error {
	return r.db.WithContext(ctx).Omit("created_at").Save(placement).Error
}

func (r *placementRepo) WithTx(tx *gorm.DB) usecase.PlacementRepository {
	return &placementRepo{db: tx}
}
