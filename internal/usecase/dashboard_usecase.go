package usecase

import (
	"context"
	"sync"
)

type dashboardUsecase struct {
	repo DashboardRepository
}

func NewDashboardUsecase(repo DashboardRepository) DashboardUsecase {
	return &dashboardUsecase{repo: repo}
}

func (u *dashboardUsecase) GetStats(ctx context.Context, userID string) (*DashboardStats, error) {
	// Menjalankan query secara paralel menggunakan goroutines
	var (
		stats DashboardStats
		errs  []error
		wg    sync.WaitGroup
		mu    sync.Mutex
	)

	queries := []func(){
		func() {
			count, err := u.repo.CountIncomingLetters(ctx)
			mu.Lock()
			if err != nil {
				errs = append(errs, err)
			} else {
				stats.TotalIncoming = count
			}
			mu.Unlock()
		},
		func() {
			count, err := u.repo.CountOutgoingLetters(ctx)
			mu.Lock()
			if err != nil {
				errs = append(errs, err)
			} else {
				stats.TotalOutgoing = count
			}
			mu.Unlock()
		},
		func() {
			count, err := u.repo.CountDraftSurats(ctx)
			mu.Lock()
			if err != nil {
				errs = append(errs, err)
			} else {
				stats.TotalDrafts = count
			}
			mu.Unlock()
		},
		func() {
			count, err := u.repo.CountUserDispositions(ctx, userID)
			mu.Lock()
			if err != nil {
				errs = append(errs, err)
			} else {
				stats.TotalDisposition = count
			}
			mu.Unlock()
		},
		func() {
			count, err := u.repo.CountUserPendingTasks(ctx, userID)
			mu.Lock()
			if err != nil {
				errs = append(errs, err)
			} else {
				stats.PendingTask = count
			}
			mu.Unlock()
		},
	}

	wg.Add(len(queries))
	for _, q := range queries {
		go func(query func()) {
			defer wg.Done()
			query()
		}(q)
	}

	wg.Wait()

	if len(errs) > 0 {
		return nil, errs[0] // Mengembalikan error pertama yang ditemukan
	}

	return &stats, nil
}
