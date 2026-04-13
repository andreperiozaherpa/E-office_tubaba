package usecase

import (
	"context"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/pkg/utils"
)

type organizationUsecase struct {
	opdRepo      OPDRepository
	uptdRepo     UPTDRepository
	categoryRepo OrgCategoryRepository
}

func NewOrganizationUsecase(o OPDRepository, u UPTDRepository, c OrgCategoryRepository) OrganizationUsecase {
	return &organizationUsecase{
		opdRepo:      o,
		uptdRepo:     u,
		categoryRepo: c,
	}
}

// --- OPD ---

func (u *organizationUsecase) ListOPDs(ctx context.Context) ([]entity.OPD, error) {
	return u.opdRepo.FindAll(ctx)
}

func (u *organizationUsecase) GetOPD(ctx context.Context, id string) (*entity.OPD, error) {
	return u.opdRepo.FindByID(ctx, id)
}

func (u *organizationUsecase) CreateOPD(ctx context.Context, opd *entity.OPD) error {
	opd.ID = utils.NewUUID()
	return u.opdRepo.Create(ctx, opd)
}

func (u *organizationUsecase) UpdateOPD(ctx context.Context, opd *entity.OPD) error {
	existing, err := u.opdRepo.FindByID(ctx, opd.ID)
	if err != nil {
		return err
	}

	// Update only provided fields
	if opd.Nama != "" {
		existing.Nama = opd.Nama
	}
	if opd.Kode != "" {
		existing.Kode = opd.Kode
	}
	if opd.Alamat != "" {
		existing.Alamat = opd.Alamat
	}
	if opd.Telepon != "" {
		existing.Telepon = opd.Telepon
	}
	if opd.Email != "" {
		existing.Email = opd.Email
	}
	if opd.Website != nil && *opd.Website != "" {
		existing.Website = opd.Website
	}
	if opd.ParentID != nil && *opd.ParentID != "" {
		existing.ParentID = opd.ParentID
	}
	if opd.Status != "" {
		existing.Status = opd.Status
	}

	if err := u.opdRepo.Update(ctx, existing); err != nil {
		return err
	}
	*opd = *existing
	return nil
}

func (u *organizationUsecase) DeleteOPD(ctx context.Context, id string) error {
	return u.opdRepo.Delete(ctx, id)
}

// --- UPTD ---

func (u *organizationUsecase) ListUPTDs(ctx context.Context) ([]entity.UPTD, error) {
	return u.uptdRepo.FindAll(ctx)
}

func (u *organizationUsecase) GetUPTD(ctx context.Context, id string) (*entity.UPTD, error) {
	return u.uptdRepo.FindByID(ctx, id)
}

func (u *organizationUsecase) CreateUPTD(ctx context.Context, uptd *entity.UPTD) error {
	uptd.ID = utils.NewUUID()
	return u.uptdRepo.Create(ctx, uptd)
}

func (u *organizationUsecase) UpdateUPTD(ctx context.Context, uptd *entity.UPTD) error {
	existing, err := u.uptdRepo.FindByID(ctx, uptd.ID)
	if err != nil {
		return err
	}

	if uptd.Nama != "" {
		existing.Nama = uptd.Nama
	}
	if uptd.Kode != "" {
		existing.Kode = uptd.Kode
	}
	if uptd.Alamat != "" {
		existing.Alamat = uptd.Alamat
	}
	if uptd.Telepon != "" {
		existing.Telepon = uptd.Telepon
	}
	if uptd.Email != "" {
		existing.Email = uptd.Email
	}
	if uptd.OpdID != "" {
		existing.OpdID = uptd.OpdID
	}
	if uptd.Status != "" {
		existing.Status = uptd.Status
	}
	if uptd.Tipe != "" {
		existing.Tipe = uptd.Tipe
	}

	if err := u.uptdRepo.Update(ctx, existing); err != nil {
		return err
	}
	*uptd = *existing
	return nil
}

func (u *organizationUsecase) DeleteUPTD(ctx context.Context, id string) error {
	return u.uptdRepo.Delete(ctx, id)
}

// --- Org Structure ---

func (u *organizationUsecase) GetOrgTree(ctx context.Context) (interface{}, error) {
	opds, err := u.opdRepo.FindAll(ctx)
	if err != nil {
		return nil, err
	}

	uptds, err := u.uptdRepo.FindAll(ctx)
	if err != nil {
		return nil, err
	}

	// Map UPTDs to their respective OPDs
	uptdMap := make(map[string][]entity.UPTD)
	for _, uptd := range uptds {
		uptdMap[uptd.OpdID] = append(uptdMap[uptd.OpdID], uptd)
	}

	// Final Tree structure
	type TreeNode struct {
		ID       string      `json:"id"`
		Name     string      `json:"name"`
		Type     string      `json:"type"` // "OPD" or "UPTD"
		Children []TreeNode  `json:"children,omitempty"`
	}

	// Helper to build recursive OPD tree
	var buildTree func(parentID *string) []TreeNode
	buildTree = func(parentID *string) []TreeNode {
		var nodes []TreeNode
		for _, opd := range opds {
			// Check if this OPD is a child of the current parentID
			isMatch := (parentID == nil && opd.ParentID == nil) || 
			           (parentID != nil && opd.ParentID != nil && *opd.ParentID == *parentID)
			
			if isMatch {
				node := TreeNode{
					ID:   opd.ID,
					Name: opd.Nama,
					Type: "OPD",
				}
				
				// Get child OPDs
				node.Children = buildTree(&opd.ID)
				
				// Add UPTDs under this OPD
				if childrenUPTDs, ok := uptdMap[opd.ID]; ok {
					for _, u := range childrenUPTDs {
						node.Children = append(node.Children, TreeNode{
							ID:   u.ID,
							Name: u.Nama,
							Type: "UPTD",
						})
					}
				}
				nodes = append(nodes, node)
			}
		}
		return nodes
	}

	return buildTree(nil), nil
}

// --- OrgCategory ---

func (u *organizationUsecase) ListOrgCategories(ctx context.Context) ([]entity.OrgCategory, error) {
	return u.categoryRepo.FindAll(ctx)
}

func (u *organizationUsecase) CreateOrgCategory(ctx context.Context, cat *entity.OrgCategory) error {
	cat.ID = utils.NewUUID()
	return u.categoryRepo.Create(ctx, cat)
}

func (u *organizationUsecase) UpdateOrgCategory(ctx context.Context, cat *entity.OrgCategory) error {
	existing, err := u.categoryRepo.FindByID(ctx, cat.ID)
	if err != nil {
		return err
	}

	// Update only provided fields (simple merge for now)
	if cat.Name != "" {
		existing.Name = cat.Name
	}
	if cat.Description != "" {
		existing.Description = cat.Description
	}

	// Save the modified existing record (preserves CreatedAt)
	if err := u.categoryRepo.Update(ctx, existing); err != nil {
		return err
	}

	// Update the input object so the handler returns full data
	*cat = *existing
	return nil
}

func (u *organizationUsecase) DeleteOrgCategory(ctx context.Context, id string) error {
	return u.categoryRepo.Delete(ctx, id)
}
