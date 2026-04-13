package usecase

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
)

type OPDRepository interface {
	FindAll(ctx context.Context) ([]entity.OPD, error)
	FindByID(ctx context.Context, id string) (*entity.OPD, error)
	Create(ctx context.Context, opd *entity.OPD) error
	Update(ctx context.Context, opd *entity.OPD) error
	Delete(ctx context.Context, id string) error
}

type UPTDRepository interface {
	FindAll(ctx context.Context) ([]entity.UPTD, error)
	FindByID(ctx context.Context, id string) (*entity.UPTD, error)
	Create(ctx context.Context, uptd *entity.UPTD) error
	Update(ctx context.Context, uptd *entity.UPTD) error
	Delete(ctx context.Context, id string) error
}

type OrgCategoryRepository interface {
	FindAll(ctx context.Context) ([]entity.OrgCategory, error)
	FindByID(ctx context.Context, id string) (*entity.OrgCategory, error)
	Create(ctx context.Context, cat *entity.OrgCategory) error
	Update(ctx context.Context, cat *entity.OrgCategory) error
	Delete(ctx context.Context, id string) error
}

type OrganizationUsecase interface {
	// OPD
	ListOPDs(ctx context.Context) ([]entity.OPD, error)
	GetOPD(ctx context.Context, id string) (*entity.OPD, error)
	CreateOPD(ctx context.Context, opd *entity.OPD) error
	UpdateOPD(ctx context.Context, opd *entity.OPD) error
	DeleteOPD(ctx context.Context, id string) error
	// UPTD
	ListUPTDs(ctx context.Context) ([]entity.UPTD, error)
	GetUPTD(ctx context.Context, id string) (*entity.UPTD, error)
	CreateUPTD(ctx context.Context, uptd *entity.UPTD) error
	UpdateUPTD(ctx context.Context, uptd *entity.UPTD) error
	DeleteUPTD(ctx context.Context, id string) error
	// Org Structure
	GetOrgTree(ctx context.Context) (interface{}, error)
	// OrgCategory
	ListOrgCategories(ctx context.Context) ([]entity.OrgCategory, error)
	CreateOrgCategory(ctx context.Context, cat *entity.OrgCategory) error
	UpdateOrgCategory(ctx context.Context, cat *entity.OrgCategory) error
	DeleteOrgCategory(ctx context.Context, id string) error
}
