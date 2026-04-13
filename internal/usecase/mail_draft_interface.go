package usecase

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
)

type DraftSuratRepository interface {
	FindAll(ctx context.Context, page, limit int) ([]entity.DraftSurat, int64, error)
	FindByID(ctx context.Context, id string) (*entity.DraftSurat, error)
	Create(ctx context.Context, draft *entity.DraftSurat) error
	Update(ctx context.Context, draft *entity.DraftSurat) error
	Delete(ctx context.Context, id string) error
}

type WorkflowStepRepository interface {
	FindByDraftID(ctx context.Context, draftID string) ([]entity.WorkflowStep, error)
	FindByID(ctx context.Context, id string) (*entity.WorkflowStep, error)
	Create(ctx context.Context, step *entity.WorkflowStep) error
	Update(ctx context.Context, step *entity.WorkflowStep) error
	DeleteByDraftID(ctx context.Context, draftID string) error
}

type ParafAssignmentRepository interface {
	FindByDraftID(ctx context.Context, draftID string) ([]entity.ParafAssignment, error)
	CreateBatch(ctx context.Context, assignments []entity.ParafAssignment) error
	DeleteByDraftID(ctx context.Context, draftID string) error
}

type MailDraftUsecase interface {
	List(ctx context.Context, page, limit int) ([]entity.DraftSurat, int64, error)
	GetByID(ctx context.Context, id string) (*entity.DraftSurat, error)
	Create(ctx context.Context, draft *entity.DraftSurat) error
	Update(ctx context.Context, draft *entity.DraftSurat) error
	Delete(ctx context.Context, id string) error
	AssignUntukParaf(ctx context.Context, draftID string, assignments []entity.ParafAssignment) error
	GetAssignments(ctx context.Context, draftID string) ([]entity.ParafAssignment, error)
	SubmitForReview(ctx context.Context, draftID string) error
	ReviewDraft(ctx context.Context, draftID string, action string, note *string, points []string) error
	SignDocument(ctx context.Context, draftID string, signedFileURL string) error
}
