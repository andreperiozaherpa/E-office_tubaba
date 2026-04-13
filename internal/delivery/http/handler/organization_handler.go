package handler

import (
	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"github.com/andre/e-office-backend/pkg/response"
	"github.com/gin-gonic/gin"
)

type OrganizationHandler struct {
	orgUsecase usecase.OrganizationUsecase
}

func NewOrganizationHandler(u usecase.OrganizationUsecase) *OrganizationHandler {
	return &OrganizationHandler{orgUsecase: u}
}

// --- OPD ---

func (h *OrganizationHandler) ListOPDs(c *gin.Context) {
	opds, err := h.orgUsecase.ListOPDs(c.Request.Context())
	if err != nil {
		response.InternalError(c, "Gagal mengambil data OPD", err)
		return
	}
	response.OK(c, "Berhasil mengambil data OPD", opds)
}

func (h *OrganizationHandler) GetOPD(c *gin.Context) {
	id := c.Param("id")
	opd, err := h.orgUsecase.GetOPD(c.Request.Context(), id)
	if err != nil {
		response.NotFound(c, "OPD tidak ditemukan")
		return
	}
	response.OK(c, "Berhasil mengambil detail OPD", opd)
}

func (h *OrganizationHandler) CreateOPD(c *gin.Context) {
	var opd entity.OPD
	if err := c.ShouldBindJSON(&opd); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	if err := h.orgUsecase.CreateOPD(c.Request.Context(), &opd); err != nil {
		response.InternalError(c, "Gagal membuat OPD", err)
		return
	}
	response.Created(c, "OPD berhasil dibuat", opd)
}

func (h *OrganizationHandler) UpdateOPD(c *gin.Context) {
	id := c.Param("id")
	var opd entity.OPD
	if err := c.ShouldBindJSON(&opd); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	opd.ID = id
	if err := h.orgUsecase.UpdateOPD(c.Request.Context(), &opd); err != nil {
		if err.Error() == "record not found" {
			response.NotFound(c, "OPD tidak ditemukan", err)
			return
		}
		response.InternalError(c, "Gagal memperbarui OPD", err)
		return
	}
	response.OK(c, "OPD berhasil diperbarui", opd)
}

func (h *OrganizationHandler) DeleteOPD(c *gin.Context) {
	id := c.Param("id")
	if err := h.orgUsecase.DeleteOPD(c.Request.Context(), id); err != nil {
		response.InternalError(c, "Gagal menghapus OPD", err)
		return
	}
	response.OK(c, "OPD berhasil dihapus", nil)
}

// --- UPTD ---

func (h *OrganizationHandler) ListUPTDs(c *gin.Context) {
	uptds, err := h.orgUsecase.ListUPTDs(c.Request.Context())
	if err != nil {
		response.InternalError(c, "Gagal mengambil data UPTD")
		return
	}
	response.OK(c, "Berhasil mengambil data UPTD", uptds)
}

func (h *OrganizationHandler) GetUPTD(c *gin.Context) {
	id := c.Param("id")
	uptd, err := h.orgUsecase.GetUPTD(c.Request.Context(), id)
	if err != nil {
		response.NotFound(c, "UPTD tidak ditemukan")
		return
	}
	response.OK(c, "Berhasil mengambil detail UPTD", uptd)
}

func (h *OrganizationHandler) CreateUPTD(c *gin.Context) {
	var uptd entity.UPTD
	if err := c.ShouldBindJSON(&uptd); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	if err := h.orgUsecase.CreateUPTD(c.Request.Context(), &uptd); err != nil {
		response.InternalError(c, "Gagal membuat UPTD", err)
		return
	}
	response.Created(c, "UPTD berhasil dibuat", uptd)
}

func (h *OrganizationHandler) UpdateUPTD(c *gin.Context) {
	id := c.Param("id")
	var uptd entity.UPTD
	if err := c.ShouldBindJSON(&uptd); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	uptd.ID = id
	if err := h.orgUsecase.UpdateUPTD(c.Request.Context(), &uptd); err != nil {
		if err.Error() == "record not found" {
			response.NotFound(c, "UPTD tidak ditemukan", err)
			return
		}
		response.InternalError(c, "Gagal memperbarui UPTD", err)
		return
	}
	response.OK(c, "UPTD berhasil diperbarui", uptd)
}

func (h *OrganizationHandler) DeleteUPTD(c *gin.Context) {
	id := c.Param("id")
	if err := h.orgUsecase.DeleteUPTD(c.Request.Context(), id); err != nil {
		response.InternalError(c, "Gagal menghapus UPTD", err)
		return
	}
	response.OK(c, "UPTD berhasil dihapus", nil)
}

// --- Org Structure ---

func (h *OrganizationHandler) GetOrgTree(c *gin.Context) {
	tree, err := h.orgUsecase.GetOrgTree(c.Request.Context())
	if err != nil {
		response.InternalError(c, "Gagal membangun struktur organisasi")
		return
	}
	response.OK(c, "Berhasil mengambil struktur organisasi", tree)
}

// --- Org Categories ---

func (h *OrganizationHandler) ListOrgCategories(c *gin.Context) {
	cats, err := h.orgUsecase.ListOrgCategories(c.Request.Context())
	if err != nil {
		response.InternalError(c, "Gagal mengambil kategori organisasi")
		return
	}
	response.OK(c, "Berhasil mengambil kategori organisasi", cats)
}

func (h *OrganizationHandler) CreateOrgCategory(c *gin.Context) {
	var cat entity.OrgCategory
	if err := c.ShouldBindJSON(&cat); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	if err := h.orgUsecase.CreateOrgCategory(c.Request.Context(), &cat); err != nil {
		response.InternalError(c, "Gagal membuat kategori organisasi", err)
		return
	}
	response.Created(c, "Kategori organisasi berhasil dibuat", cat)
}

func (h *OrganizationHandler) UpdateOrgCategory(c *gin.Context) {
	id := c.Param("id")
	var cat entity.OrgCategory
	if err := c.ShouldBindJSON(&cat); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	cat.ID = id
	if err := h.orgUsecase.UpdateOrgCategory(c.Request.Context(), &cat); err != nil {
		if err.Error() == "record not found" {
			response.NotFound(c, "Kategori organisasi tidak ditemukan", err)
			return
		}
		response.InternalError(c, "Gagal memperbarui kategori organisasi", err)
		return
	}
	response.OK(c, "Kategori organisasi berhasil diperbarui", cat)
}

func (h *OrganizationHandler) DeleteOrgCategory(c *gin.Context) {
	id := c.Param("id")
	if err := h.orgUsecase.DeleteOrgCategory(c.Request.Context(), id); err != nil {
		response.InternalError(c, "Gagal menghapus kategori organisasi", err)
		return
	}
	response.OK(c, "Kategori organisasi berhasil dihapus", nil)
}
