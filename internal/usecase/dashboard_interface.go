package usecase

import (
	"context"
)

// DashboardStats merepresentasikan rangkuman statistik untuk halaman Dashboard
type DashboardStats struct {
	TotalIncoming   int64 `json:"total_incoming"`
	TotalOutgoing   int64 `json:"total_outgoing"`
	TotalDrafts     int64 `json:"total_drafts"`
	TotalDisposition int64 `json:"total_disposition"`
	PendingTask     int64 `json:"pending_task"` // Draft butuh direview/diparaf pengguna
}

type DashboardRepository interface {
	CountIncomingLetters(ctx context.Context) (int64, error)
	CountOutgoingLetters(ctx context.Context) (int64, error)
	CountDraftSurats(ctx context.Context) (int64, error)
	CountUserDispositions(ctx context.Context, userID string) (int64, error)
	CountUserPendingTasks(ctx context.Context, userID string) (int64, error)
}

type DashboardUsecase interface {
	GetStats(ctx context.Context, userID string) (*DashboardStats, error)
}
