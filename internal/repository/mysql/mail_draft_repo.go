package mysql

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"gorm.io/gorm"
)

type mailDraftRepo struct {
	db *gorm.DB
}

// NewMailDraftRepository menciptakan instance baru dari DraftSuratRepository.
func NewMailDraftRepository(db *gorm.DB) usecase.DraftSuratRepository {
	return &mailDraftRepo{db: db}
}

func (r *mailDraftRepo) FindAll(ctx context.Context, page, limit int) ([]entity.DraftSurat, int64, error) {
	var drafts []entity.DraftSurat
	var total int64

	offset := (page - 1) * limit

	err := r.db.WithContext(ctx).Model(&entity.DraftSurat{}).Count(&total).Error
	if err != nil {
		return nil, 0, err
	}

	err = r.db.WithContext(ctx).
		Preload("Creator").
		Preload("WorkflowTemplate").
		Offset(offset).Limit(limit).
		Order("created_at DESC").
		Find(&drafts).Error

	return drafts, total, err
}

func (r *mailDraftRepo) FindByID(ctx context.Context, id string) (*entity.DraftSurat, error) {
	var draft entity.DraftSurat
	err := r.db.WithContext(ctx).
		Preload("Creator").
		Preload("WorkflowTemplate").
		Preload("WorkflowSteps", func(db *gorm.DB) *gorm.DB {
			return db.Order("urutan ASC").Preload("User")
		}).
		First(&draft, "id = ?", id).Error
	if err != nil {
		return nil, err
	}
	return &draft, nil
}

func (r *mailDraftRepo) Create(ctx context.Context, draft *entity.DraftSurat) error {
	return r.db.WithContext(ctx).Create(draft).Error
}

func (r *mailDraftRepo) Update(ctx context.Context, draft *entity.DraftSurat) error {
	return r.db.WithContext(ctx).Omit("created_at").Save(draft).Error
}

func (r *mailDraftRepo) Delete(ctx context.Context, id string) error {
	return r.db.WithContext(ctx).Delete(&entity.DraftSurat{}, "id = ?", id).Error
}
