package mysql

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"gorm.io/gorm"
)

type careerTypeRepo struct {
	db *gorm.DB
}

func NewCareerTypeRepository(db *gorm.DB) usecase.CareerTypeRepository {
	return &careerTypeRepo{db: db}
}

func (r *careerTypeRepo) FindAll(ctx context.Context) ([]entity.CareerType, error) {
	var careerTypes []entity.CareerType
	err := r.db.WithContext(ctx).Order("name asc").Find(&careerTypes).Error
	return careerTypes, err
}

func (r *careerTypeRepo) FindByID(ctx context.Context, id string) (*entity.CareerType, error) {
	var careerType entity.CareerType
	err := r.db.WithContext(ctx).First(&careerType, "id = ?", id).Error
	return &careerType, err
}

func (r *careerTypeRepo) Create(ctx context.Context, careerType *entity.CareerType) error {
	return r.db.WithContext(ctx).Create(careerType).Error
}

func (r *careerTypeRepo) Update(ctx context.Context, careerType *entity.CareerType) error {
	return r.db.WithContext(ctx).Omit("created_at").Save(careerType).Error
}

func (r *careerTypeRepo) Delete(ctx context.Context, id string) error {
	return r.db.WithContext(ctx).Delete(&entity.CareerType{}, "id = ?", id).Error
}
