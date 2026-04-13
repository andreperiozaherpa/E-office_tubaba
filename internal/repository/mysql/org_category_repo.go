package mysql

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"gorm.io/gorm"
)

type orgCategoryRepo struct {
	db *gorm.DB
}

func NewOrgCategoryRepository(db *gorm.DB) usecase.OrgCategoryRepository {
	return &orgCategoryRepo{db: db}
}

func (r *orgCategoryRepo) FindAll(ctx context.Context) ([]entity.OrgCategory, error) {
	var categories []entity.OrgCategory
	err := r.db.WithContext(ctx).Find(&categories).Error
	return categories, err
}

func (r *orgCategoryRepo) FindByID(ctx context.Context, id string) (*entity.OrgCategory, error) {
	var cat entity.OrgCategory
	err := r.db.WithContext(ctx).First(&cat, "id = ?", id).Error
	if err != nil {
		return nil, err
	}
	return &cat, nil
}

func (r *orgCategoryRepo) Create(ctx context.Context, cat *entity.OrgCategory) error {
	return r.db.WithContext(ctx).Create(cat).Error
}

func (r *orgCategoryRepo) Update(ctx context.Context, cat *entity.OrgCategory) error {
	return r.db.WithContext(ctx).Omit("created_at").Save(cat).Error
}

func (r *orgCategoryRepo) Delete(ctx context.Context, id string) error {
	return r.db.WithContext(ctx).Delete(&entity.OrgCategory{}, "id = ?", id).Error
}
