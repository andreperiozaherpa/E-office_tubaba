package usecase

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
)

type mailConfigUsecase struct {
	categoryRepo      MailCategoryRepository
	workflowRepo WorkflowTemplateRepository
}

func NewMailConfigUsecase(cr MailCategoryRepository, wr WorkflowTemplateRepository) MailConfigUsecase {
	return &mailConfigUsecase{
		categoryRepo: cr,
		workflowRepo: wr,
	}
}

// Categories
func (u *mailConfigUsecase) ListCategories(ctx context.Context) ([]entity.MailCategory, error) {
	return u.categoryRepo.FindAll(ctx)
}

func (u *mailConfigUsecase) CreateCategory(ctx context.Context, cat *entity.MailCategory) error {
	return u.categoryRepo.Create(ctx, cat)
}

func (u *mailConfigUsecase) UpdateCategory(ctx context.Context, cat *entity.MailCategory) error {
	return u.categoryRepo.Update(ctx, cat)
}

func (u *mailConfigUsecase) DeleteCategory(ctx context.Context, id string) error {
	return u.categoryRepo.Delete(ctx, id)
}

// Workflow Templates
func (u *mailConfigUsecase) ListTemplates(ctx context.Context) ([]entity.WorkflowTemplate, error) {
	return u.workflowRepo.FindAll(ctx)
}

func (u *mailConfigUsecase) GetTemplate(ctx context.Context, id string) (*entity.WorkflowTemplate, error) {
	return u.workflowRepo.FindByID(ctx, id)
}

func (u *mailConfigUsecase) CreateTemplate(ctx context.Context, tmpl *entity.WorkflowTemplate) error {
	return u.workflowRepo.Create(ctx, tmpl)
}

func (u *mailConfigUsecase) UpdateTemplate(ctx context.Context, tmpl *entity.WorkflowTemplate) error {
	return u.workflowRepo.Update(ctx, tmpl)
}

func (u *mailConfigUsecase) DeleteTemplate(ctx context.Context, id string) error {
	return u.workflowRepo.Delete(ctx, id)
}
