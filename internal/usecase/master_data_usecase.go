package usecase

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/pkg/utils"
)

type masterDataUsecase struct {
	roleRepo     RoleRepository
	rankRepo     RankRepository
	positionRepo PositionRepository
	careerRepo   CareerTypeRepository
}

func NewMasterDataUsecase(
	rr RoleRepository,
	rk RankRepository,
	pr PositionRepository,
	cr CareerTypeRepository,
) MasterDataUsecase {
	return &masterDataUsecase{
		roleRepo:     rr,
		rankRepo:     rk,
		positionRepo: pr,
		careerRepo:   cr,
	}
}

// --- Roles ---
func (u *masterDataUsecase) ListRoles(ctx context.Context) ([]entity.Role, error) {
	return u.roleRepo.FindAll(ctx)
}
func (u *masterDataUsecase) GetRole(ctx context.Context, id string) (*entity.Role, error) {
	return u.roleRepo.FindByID(ctx, id)
}
func (u *masterDataUsecase) CreateRole(ctx context.Context, role *entity.Role) error {
	role.ID = utils.NewUUID()
	return u.roleRepo.Create(ctx, role)
}
func (u *masterDataUsecase) UpdateRole(ctx context.Context, role *entity.Role) error {
	return u.roleRepo.Update(ctx, role)
}
func (u *masterDataUsecase) DeleteRole(ctx context.Context, id string) error {
	return u.roleRepo.Delete(ctx, id)
}

// --- Ranks ---
func (u *masterDataUsecase) ListRanks(ctx context.Context) ([]entity.Rank, error) {
	return u.rankRepo.FindAll(ctx)
}
func (u *masterDataUsecase) GetRank(ctx context.Context, id string) (*entity.Rank, error) {
	return u.rankRepo.FindByID(ctx, id)
}
func (u *masterDataUsecase) CreateRank(ctx context.Context, rank *entity.Rank) error {
	rank.ID = utils.NewUUID()
	return u.rankRepo.Create(ctx, rank)
}
func (u *masterDataUsecase) UpdateRank(ctx context.Context, rank *entity.Rank) error {
	return u.rankRepo.Update(ctx, rank)
}
func (u *masterDataUsecase) DeleteRank(ctx context.Context, id string) error {
	return u.rankRepo.Delete(ctx, id)
}

// --- Positions ---
func (u *masterDataUsecase) ListPositions(ctx context.Context) ([]entity.Position, error) {
	return u.positionRepo.FindAll(ctx)
}
func (u *masterDataUsecase) GetPosition(ctx context.Context, id string) (*entity.Position, error) {
	return u.positionRepo.FindByID(ctx, id)
}
func (u *masterDataUsecase) CreatePosition(ctx context.Context, pos *entity.Position) error {
	pos.ID = utils.NewUUID()
	return u.positionRepo.Create(ctx, pos)
}
func (u *masterDataUsecase) UpdatePosition(ctx context.Context, pos *entity.Position) error {
	return u.positionRepo.Update(ctx, pos)
}
func (u *masterDataUsecase) DeletePosition(ctx context.Context, id string) error {
	return u.positionRepo.Delete(ctx, id)
}

// --- CareerTypes ---
func (u *masterDataUsecase) ListCareerTypes(ctx context.Context) ([]entity.CareerType, error) {
	return u.careerRepo.FindAll(ctx)
}
func (u *masterDataUsecase) GetCareerType(ctx context.Context, id string) (*entity.CareerType, error) {
	return u.careerRepo.FindByID(ctx, id)
}
func (u *masterDataUsecase) CreateCareerType(ctx context.Context, ct *entity.CareerType) error {
	ct.ID = utils.NewUUID()
	return u.careerRepo.Create(ctx, ct)
}
func (u *masterDataUsecase) UpdateCareerType(ctx context.Context, ct *entity.CareerType) error {
	return u.careerRepo.Update(ctx, ct)
}
func (u *masterDataUsecase) DeleteCareerType(ctx context.Context, id string) error {
	return u.careerRepo.Delete(ctx, id)
}
