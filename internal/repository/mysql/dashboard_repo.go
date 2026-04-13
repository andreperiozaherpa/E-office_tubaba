package mysql

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"gorm.io/gorm"
)

type dashboardRepository struct {
	db *gorm.DB
}

func NewDashboardRepository(db *gorm.DB) usecase.DashboardRepository {
	return &dashboardRepository{db: db}
}

func (r *dashboardRepository) CountIncomingLetters(ctx context.Context) (int64, error) {
	var count int64
	err := r.db.WithContext(ctx).Model(&entity.IncomingLetter{}).Count(&count).Error
	return count, err
}

func (r *dashboardRepository) CountOutgoingLetters(ctx context.Context) (int64, error) {
	var count int64
	err := r.db.WithContext(ctx).Model(&entity.OutgoingLetter{}).Count(&count).Error
	return count, err
}

func (r *dashboardRepository) CountDraftSurats(ctx context.Context) (int64, error) {
	var count int64
	err := r.db.WithContext(ctx).Model(&entity.DraftSurat{}).Count(&count).Error
	return count, err
}

func (r *dashboardRepository) CountUserDispositions(ctx context.Context, userID string) (int64, error) {
	var count int64
	// Mencari disposisi dimana JSON array `kepada` berisi userID.
	// MySQL JSON_CONTAINS function checks if the array contains the string value.
	// Since userID is a string, we pass it quoted appropriately for JSON_CONTAINS.
	err := r.db.WithContext(ctx).Model(&entity.Disposition{}).
		Where("JSON_CONTAINS(kepada, ?)", "\""+userID+"\"").
		Count(&count).Error
	return count, err
}

func (r *dashboardRepository) CountUserPendingTasks(ctx context.Context, userID string) (int64, error) {
	var count int64
	err := r.db.WithContext(ctx).Model(&entity.WorkflowStep{}).
		Where("user_id = ?", userID).
		Where("status IN ?", []string{"pending", "active"}).
		Count(&count).Error
	return count, err
}
