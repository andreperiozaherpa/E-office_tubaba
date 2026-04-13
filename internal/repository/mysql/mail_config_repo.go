package mysql

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"gorm.io/gorm"
)

// --- Mail Category Repo ---

type mailCategoryRepo struct {
	db *gorm.DB
}

func NewMailCategoryRepository(db *gorm.DB) usecase.MailCategoryRepository {
	return &mailCategoryRepo{db: db}
}

func (r *mailCategoryRepo) FindAll(ctx context.Context) ([]entity.MailCategory, error) {
	var cats []entity.MailCategory
	err := r.db.WithContext(ctx).Find(&cats).Error
	return cats, err
}

func (r *mailCategoryRepo) FindByID(ctx context.Context, id string) (*entity.MailCategory, error) {
	var cat entity.MailCategory
	err := r.db.WithContext(ctx).First(&cat, "id = ?", id).Error
	if err != nil {
		return nil, err
	}
	return &cat, nil
}

func (r *mailCategoryRepo) Create(ctx context.Context, cat *entity.MailCategory) error {
	return r.db.WithContext(ctx).Create(cat).Error
}

func (r *mailCategoryRepo) Update(ctx context.Context, cat *entity.MailCategory) error {
	return r.db.WithContext(ctx).Omit("created_at").Save(cat).Error
}

func (r *mailCategoryRepo) Delete(ctx context.Context, id string) error {
	return r.db.WithContext(ctx).Delete(&entity.MailCategory{}, "id = ?", id).Error
}

// --- Workflow Template Repo ---

type workflowTemplateRepo struct {
	db *gorm.DB
}

func NewWorkflowTemplateRepository(db *gorm.DB) usecase.WorkflowTemplateRepository {
	return &workflowTemplateRepo{db: db}
}

func (r *workflowTemplateRepo) FindAll(ctx context.Context) ([]entity.WorkflowTemplate, error) {
	var tmpls []entity.WorkflowTemplate
	err := r.db.WithContext(ctx).Preload("Levels").Find(&tmpls).Error
	return tmpls, err
}

func (r *workflowTemplateRepo) FindByID(ctx context.Context, id string) (*entity.WorkflowTemplate, error) {
	var tmpl entity.WorkflowTemplate
	err := r.db.WithContext(ctx).Preload("Levels", func(db *gorm.DB) *gorm.DB {
		return db.Order("urutan ASC")
	}).First(&tmpl, "id = ?", id).Error
	if err != nil {
		return nil, err
	}
	return &tmpl, nil
}

func (r *workflowTemplateRepo) Create(ctx context.Context, tmpl *entity.WorkflowTemplate) error {
	return r.db.WithContext(ctx).Create(tmpl).Error
}

func (r *workflowTemplateRepo) Update(ctx context.Context, tmpl *entity.WorkflowTemplate) error {
	return r.db.WithContext(ctx).Omit("created_at").Save(tmpl).Error
}

func (r *workflowTemplateRepo) Delete(ctx context.Context, id string) error {
	return r.db.WithContext(ctx).Delete(&entity.WorkflowTemplate{}, "id = ?", id).Error
}
