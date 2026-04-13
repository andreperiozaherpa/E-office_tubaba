package mysql

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"gorm.io/gorm"
)

type workflowStepRepo struct {
	db *gorm.DB
}

// NewWorkflowStepRepository menciptakan instance baru dari WorkflowStepRepository.
func NewWorkflowStepRepository(db *gorm.DB) usecase.WorkflowStepRepository {
	return &workflowStepRepo{db: db}
}

func (r *workflowStepRepo) FindByDraftID(ctx context.Context, draftID string) ([]entity.WorkflowStep, error) {
	var steps []entity.WorkflowStep
	err := r.db.WithContext(ctx).
		Preload("User").
		Where("draft_id = ?", draftID).
		Order("urutan ASC").
		Find(&steps).Error
	return steps, err
}

func (r *workflowStepRepo) FindByID(ctx context.Context, id string) (*entity.WorkflowStep, error) {
	var step entity.WorkflowStep
	err := r.db.WithContext(ctx).Preload("User").First(&step, "id = ?", id).Error
	if err != nil {
		return nil, err
	}
	return &step, nil
}

func (r *workflowStepRepo) Create(ctx context.Context, step *entity.WorkflowStep) error {
	return r.db.WithContext(ctx).Create(step).Error
}

func (r *workflowStepRepo) Update(ctx context.Context, step *entity.WorkflowStep) error {
	return r.db.WithContext(ctx).Omit("created_at").Save(step).Error
}

func (r *workflowStepRepo) DeleteByDraftID(ctx context.Context, draftID string) error {
	return r.db.WithContext(ctx).Delete(&entity.WorkflowStep{}, "draft_id = ?", draftID).Error
}
