package usecase

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
)

type MailCategoryRepository interface {
	FindAll(ctx context.Context) ([]entity.MailCategory, error)
	FindByID(ctx context.Context, id string) (*entity.MailCategory, error)
	Create(ctx context.Context, cat *entity.MailCategory) error
	Update(ctx context.Context, cat *entity.MailCategory) error
	Delete(ctx context.Context, id string) error
}

type WorkflowTemplateRepository interface {
	FindAll(ctx context.Context) ([]entity.WorkflowTemplate, error)
	FindByID(ctx context.Context, id string) (*entity.WorkflowTemplate, error)
	Create(ctx context.Context, tmpl *entity.WorkflowTemplate) error
	Update(ctx context.Context, tmpl *entity.WorkflowTemplate) error
	Delete(ctx context.Context, id string) error
}

type MailConfigUsecase interface {
	// Categories
	ListCategories(ctx context.Context) ([]entity.MailCategory, error)
	CreateCategory(ctx context.Context, cat *entity.MailCategory) error
	UpdateCategory(ctx context.Context, cat *entity.MailCategory) error
	DeleteCategory(ctx context.Context, id string) error
	// Workflow Templates
	ListTemplates(ctx context.Context) ([]entity.WorkflowTemplate, error)
	GetTemplate(ctx context.Context, id string) (*entity.WorkflowTemplate, error)
	CreateTemplate(ctx context.Context, tmpl *entity.WorkflowTemplate) error
	UpdateTemplate(ctx context.Context, tmpl *entity.WorkflowTemplate) error
	DeleteTemplate(ctx context.Context, id string) error
}
