package usecase

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
)

type IncomingLetterRepository interface {
	FindAll(ctx context.Context, page, limit int) ([]entity.IncomingLetter, int64, error)
	FindByID(ctx context.Context, id string) (*entity.IncomingLetter, error)
	Create(ctx context.Context, letter *entity.IncomingLetter) error
	Update(ctx context.Context, letter *entity.IncomingLetter) error
	Delete(ctx context.Context, id string) error
}

type DispositionRepository interface {
	FindByLetterID(ctx context.Context, letterID string) ([]entity.Disposition, error)
	Create(ctx context.Context, disp *entity.Disposition) error
}

type OutgoingLetterRepository interface {
	FindAll(ctx context.Context, page, limit int) ([]entity.OutgoingLetter, int64, error)
	FindByID(ctx context.Context, id string) (*entity.OutgoingLetter, error)
	Create(ctx context.Context, letter *entity.OutgoingLetter) error
	Update(ctx context.Context, letter *entity.OutgoingLetter) error
}

type MailDistributionUsecase interface {
	ListIncoming(ctx context.Context, page, limit int) ([]entity.IncomingLetter, int64, error)
	RegisterLetter(ctx context.Context, letter *entity.IncomingLetter) error
	DeleteIncoming(ctx context.Context, id string) error
	ProcessDisposition(ctx context.Context, letterID string, disp *entity.Disposition) error
	ListOutgoing(ctx context.Context, page, limit int) ([]entity.OutgoingLetter, int64, error)
	DistributeLetter(ctx context.Context, letterID string, targetOpdIDs []string) error
}
