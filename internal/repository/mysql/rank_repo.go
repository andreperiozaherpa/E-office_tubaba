package mysql

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"gorm.io/gorm"
)

type rankRepo struct {
	db *gorm.DB
}

func NewRankRepository(db *gorm.DB) usecase.RankRepository {
	return &rankRepo{db: db}
}

func (r *rankRepo) FindAll(ctx context.Context) ([]entity.Rank, error) {
	var ranks []entity.Rank
	err := r.db.WithContext(ctx).Find(&ranks).Error
	return ranks, err
}

func (r *rankRepo) FindByID(ctx context.Context, id string) (*entity.Rank, error) {
	var rank entity.Rank
	err := r.db.WithContext(ctx).First(&rank, "id = ?", id).Error
	if err != nil {
		return nil, err
	}
	return &rank, nil
}

func (r *rankRepo) Create(ctx context.Context, rank *entity.Rank) error {
	return r.db.WithContext(ctx).Create(rank).Error
}

func (r *rankRepo) Update(ctx context.Context, rank *entity.Rank) error {
	return r.db.WithContext(ctx).Omit("created_at").Save(rank).Error
}

func (r *rankRepo) Delete(ctx context.Context, id string) error {
	return r.db.WithContext(ctx).Delete(&entity.Rank{}, "id = ?", id).Error
}
