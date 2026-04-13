package mysql

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"gorm.io/gorm"
)

type incomingLetterRepository struct {
	db *gorm.DB
}

func NewIncomingLetterRepository(db *gorm.DB) usecase.IncomingLetterRepository {
	return &incomingLetterRepository{db: db}
}

func (r *incomingLetterRepository) FindAll(ctx context.Context, page, limit int) ([]entity.IncomingLetter, int64, error) {
	var letters []entity.IncomingLetter
	var total int64

	offset := (page - 1) * limit
	query := r.db.WithContext(ctx).Model(&entity.IncomingLetter{})

	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	err := query.Order("created_at DESC").
		Limit(limit).
		Offset(offset).
		Preload("Registrar").
		Find(&letters).Error

	return letters, total, err
}

func (r *incomingLetterRepository) FindByID(ctx context.Context, id string) (*entity.IncomingLetter, error) {
	var letter entity.IncomingLetter
	err := r.db.WithContext(ctx).
		Preload("Registrar").
		Preload("Dispositions.ByUser").
		First(&letter, "id = ?", id).Error
	if err != nil {
		return nil, err
	}
	return &letter, nil
}

func (r *incomingLetterRepository) Create(ctx context.Context, letter *entity.IncomingLetter) error {
	return r.db.WithContext(ctx).Create(letter).Error
}

func (r *incomingLetterRepository) Update(ctx context.Context, letter *entity.IncomingLetter) error {
	return r.db.WithContext(ctx).Omit("created_at").Save(letter).Error
}

func (r *incomingLetterRepository) Delete(ctx context.Context, id string) error {
	return r.db.WithContext(ctx).Delete(&entity.IncomingLetter{}, "id = ?", id).Error
}
