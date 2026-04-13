package mysql

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"gorm.io/gorm"
)

type opdRepo struct {
	db *gorm.DB
}

func NewOPDRepository(db *gorm.DB) usecase.OPDRepository {
	return &opdRepo{db: db}
}

func (r *opdRepo) FindAll(ctx context.Context) ([]entity.OPD, error) {
	var opds []entity.OPD
	err := r.db.WithContext(ctx).Preload("Parent").Order("created_at desc").Find(&opds).Error
	return opds, err
}

func (r *opdRepo) FindByID(ctx context.Context, id string) (*entity.OPD, error) {
	var opd entity.OPD
	err := r.db.WithContext(ctx).Preload("Parent").Preload("Children").First(&opd, "id = ?", id).Error
	return &opd, err
}

func (r *opdRepo) Create(ctx context.Context, opd *entity.OPD) error {
	return r.db.WithContext(ctx).Create(opd).Error
}

func (r *opdRepo) Update(ctx context.Context, opd *entity.OPD) error {
	return r.db.WithContext(ctx).Omit("created_at").Save(opd).Error
}

func (r *opdRepo) Delete(ctx context.Context, id string) error {
	return r.db.WithContext(ctx).Delete(&entity.OPD{}, "id = ?", id).Error
}
