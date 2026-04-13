package mysql

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"gorm.io/gorm"
)

type outgoingLetterRepo struct {
	db *gorm.DB
}

func NewOutgoingLetterRepository(db *gorm.DB) usecase.OutgoingLetterRepository {
	return &outgoingLetterRepo{db: db}
}

func (r *outgoingLetterRepo) FindAll(ctx context.Context, page, limit int) ([]entity.OutgoingLetter, int64, error) {
	var letters []entity.OutgoingLetter
	var total int64
	offset := (page - 1) * limit

	err := r.db.WithContext(ctx).Model(&entity.OutgoingLetter{}).Count(&total).Error
	if err != nil {
		return nil, 0, err
	}

	err = r.db.WithContext(ctx).
		Preload("Draft").
		Offset(offset).Limit(limit).
		Order("created_at DESC").
		Find(&letters).Error

	return letters, total, err
}

func (r *outgoingLetterRepo) FindByID(ctx context.Context, id string) (*entity.OutgoingLetter, error) {
	var letter entity.OutgoingLetter
	err := r.db.WithContext(ctx).Preload("Draft").First(&letter, "id = ?", id).Error
	if err != nil {
		return nil, err
	}
	return &letter, nil
}

func (r *outgoingLetterRepo) Create(ctx context.Context, letter *entity.OutgoingLetter) error {
	return r.db.WithContext(ctx).Create(letter).Error
}

func (r *outgoingLetterRepo) Update(ctx context.Context, letter *entity.OutgoingLetter) error {
	return r.db.WithContext(ctx).Omit("created_at").Save(letter).Error
}
