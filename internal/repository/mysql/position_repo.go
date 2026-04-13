package mysql

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"gorm.io/gorm"
)

type positionRepo struct {
	db *gorm.DB
}

func NewPositionRepository(db *gorm.DB) usecase.PositionRepository {
	return &positionRepo{db: db}
}

func (r *positionRepo) FindAll(ctx context.Context) ([]entity.Position, error) {
	var pos []entity.Position
	err := r.db.WithContext(ctx).Find(&pos).Error
	return pos, err
}

func (r *positionRepo) FindByID(ctx context.Context, id string) (*entity.Position, error) {
	var p entity.Position
	err := r.db.WithContext(ctx).First(&p, "id = ?", id).Error
	if err != nil {
		return nil, err
	}
	return &p, nil
}

func (r *positionRepo) Create(ctx context.Context, pos *entity.Position) error {
	return r.db.WithContext(ctx).Create(pos).Error
}

func (r *positionRepo) Update(ctx context.Context, pos *entity.Position) error {
	return r.db.WithContext(ctx).Omit("created_at").Save(pos).Error
}

func (r *positionRepo) Delete(ctx context.Context, id string) error {
	return r.db.WithContext(ctx).Delete(&entity.Position{}, "id = ?", id).Error
}
