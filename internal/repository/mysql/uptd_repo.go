package mysql

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"gorm.io/gorm"
)

type uptdRepo struct {
	db *gorm.DB
}

func NewUPTDRepository(db *gorm.DB) usecase.UPTDRepository {
	return &uptdRepo{db: db}
}

func (r *uptdRepo) FindAll(ctx context.Context) ([]entity.UPTD, error) {
	var uptds []entity.UPTD
	err := r.db.WithContext(ctx).Preload("ParentOPD").Order("nama asc").Find(&uptds).Error
	return uptds, err
}

func (r *uptdRepo) FindByID(ctx context.Context, id string) (*entity.UPTD, error) {
	var uptd entity.UPTD
	err := r.db.WithContext(ctx).Preload("ParentOPD").First(&uptd, "id = ?", id).Error
	return &uptd, err
}

func (r *uptdRepo) Create(ctx context.Context, uptd *entity.UPTD) error {
	return r.db.WithContext(ctx).Create(uptd).Error
}

func (r *uptdRepo) Update(ctx context.Context, uptd *entity.UPTD) error {
	return r.db.WithContext(ctx).Omit("created_at").Save(uptd).Error
}

func (r *uptdRepo) Delete(ctx context.Context, id string) error {
	return r.db.WithContext(ctx).Delete(&entity.UPTD{}, "id = ?", id).Error
}
