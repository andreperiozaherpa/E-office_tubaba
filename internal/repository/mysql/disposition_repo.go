package mysql

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"gorm.io/gorm"
)

type dispositionRepository struct {
	db *gorm.DB
}

func NewDispositionRepository(db *gorm.DB) usecase.DispositionRepository {
	return &dispositionRepository{db: db}
}

func (r *dispositionRepository) FindByLetterID(ctx context.Context, letterID string) ([]entity.Disposition, error) {
	var dispositions []entity.Disposition
	err := r.db.WithContext(ctx).
		Preload("ByUser").
		Where("letter_id = ?", letterID).
		Order("created_at ASC").
		Find(&dispositions).Error
	return dispositions, err
}

func (r *dispositionRepository) Create(ctx context.Context, disp *entity.Disposition) error {
	return r.db.WithContext(ctx).Create(disp).Error
}
