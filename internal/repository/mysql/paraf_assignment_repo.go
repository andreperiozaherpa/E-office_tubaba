package mysql

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"gorm.io/gorm"
)

type parafAssignmentRepo struct {
	db *gorm.DB
}

// NewParafAssignmentRepository menciptakan instance baru dari ParafAssignmentRepository.
func NewParafAssignmentRepository(db *gorm.DB) usecase.ParafAssignmentRepository {
	return &parafAssignmentRepo{db: db}
}

func (r *parafAssignmentRepo) FindByDraftID(ctx context.Context, draftID string) ([]entity.ParafAssignment, error) {
	var assignments []entity.ParafAssignment
	err := r.db.WithContext(ctx).
		Preload("User").
		Where("draft_id = ?", draftID).
		Order("urutan ASC").
		Find(&assignments).Error
	return assignments, err
}

func (r *parafAssignmentRepo) CreateBatch(ctx context.Context, assignments []entity.ParafAssignment) error {
	return r.db.WithContext(ctx).Create(&assignments).Error
}

func (r *parafAssignmentRepo) DeleteByDraftID(ctx context.Context, draftID string) error {
	return r.db.WithContext(ctx).Delete(&entity.ParafAssignment{}, "draft_id = ?", draftID).Error
}
