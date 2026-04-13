package usecase

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
)

type RankRepository interface {
	FindAll(ctx context.Context) ([]entity.Rank, error)
	FindByID(ctx context.Context, id string) (*entity.Rank, error)
	Create(ctx context.Context, rank *entity.Rank) error
	Update(ctx context.Context, rank *entity.Rank) error
	Delete(ctx context.Context, id string) error
}

type PositionRepository interface {
	FindAll(ctx context.Context) ([]entity.Position, error)
	FindByID(ctx context.Context, id string) (*entity.Position, error)
	Create(ctx context.Context, position *entity.Position) error
	Update(ctx context.Context, position *entity.Position) error
	Delete(ctx context.Context, id string) error
}

type CareerTypeRepository interface {
	FindAll(ctx context.Context) ([]entity.CareerType, error)
	FindByID(ctx context.Context, id string) (*entity.CareerType, error)
	Create(ctx context.Context, careerType *entity.CareerType) error
	Update(ctx context.Context, careerType *entity.CareerType) error
	Delete(ctx context.Context, id string) error
}

type MasterDataUsecase interface {
	// Roles
	ListRoles(ctx context.Context) ([]entity.Role, error)
	GetRole(ctx context.Context, id string) (*entity.Role, error)
	CreateRole(ctx context.Context, role *entity.Role) error
	UpdateRole(ctx context.Context, role *entity.Role) error
	DeleteRole(ctx context.Context, id string) error

	// Ranks
	ListRanks(ctx context.Context) ([]entity.Rank, error)
	GetRank(ctx context.Context, id string) (*entity.Rank, error)
	CreateRank(ctx context.Context, rank *entity.Rank) error
	UpdateRank(ctx context.Context, rank *entity.Rank) error
	DeleteRank(ctx context.Context, id string) error

	// Positions
	ListPositions(ctx context.Context) ([]entity.Position, error)
	GetPosition(ctx context.Context, id string) (*entity.Position, error)
	CreatePosition(ctx context.Context, pos *entity.Position) error
	UpdatePosition(ctx context.Context, pos *entity.Position) error
	DeletePosition(ctx context.Context, id string) error

	// CareerTypes
	ListCareerTypes(ctx context.Context) ([]entity.CareerType, error)
	GetCareerType(ctx context.Context, id string) (*entity.CareerType, error)
	CreateCareerType(ctx context.Context, careerType *entity.CareerType) error
	UpdateCareerType(ctx context.Context, careerType *entity.CareerType) error
	DeleteCareerType(ctx context.Context, id string) error
}
