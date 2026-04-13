package handler

import (
	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"github.com/andre/e-office-backend/pkg/response"
	"github.com/gin-gonic/gin"
)

type MasterDataHandler struct {
	usecase usecase.MasterDataUsecase
}

func NewMasterDataHandler(uc usecase.MasterDataUsecase) *MasterDataHandler {
	return &MasterDataHandler{usecase: uc}
}

// --- Roles ---
func (h *MasterDataHandler) ListRoles(c *gin.Context) {
	roles, err := h.usecase.ListRoles(c.Request.Context())
	if err != nil {
		response.InternalError(c, "Gagal mengambil data role")
		return
	}
	response.OK(c, "Berhasil mengambil data role", roles)
}
func (h *MasterDataHandler) GetRole(c *gin.Context) {
	role, err := h.usecase.GetRole(c.Request.Context(), c.Param("id"))
	if err != nil {
		response.NotFound(c, "Role tidak ditemukan")
		return
	}
	response.OK(c, "Berhasil mengambil detail role", role)
}
func (h *MasterDataHandler) CreateRole(c *gin.Context) {
	var role entity.Role
	if err := c.ShouldBindJSON(&role); err != nil {
		response.BadRequest(c, err.Error())
		return
	}
	if err := h.usecase.CreateRole(c.Request.Context(), &role); err != nil {
		response.InternalError(c, "Gagal membuat role")
		return
	}
	response.Created(c, "Role berhasil dibuat", role)
}
func (h *MasterDataHandler) UpdateRole(c *gin.Context) {
	var role entity.Role
	if err := c.ShouldBindJSON(&role); err != nil {
		response.BadRequest(c, err.Error())
		return
	}
	role.ID = c.Param("id")
	if err := h.usecase.UpdateRole(c.Request.Context(), &role); err != nil {
		response.InternalError(c, "Gagal memperbarui role")
		return
	}
	response.OK(c, "Role berhasil diperbarui", role)
}
func (h *MasterDataHandler) DeleteRole(c *gin.Context) {
	if err := h.usecase.DeleteRole(c.Request.Context(), c.Param("id")); err != nil {
		response.InternalError(c, "Gagal menghapus role")
		return
	}
	response.OK(c, "Role berhasil dihapus", nil)
}

// --- Ranks ---
func (h *MasterDataHandler) ListRanks(c *gin.Context) {
	ranks, err := h.usecase.ListRanks(c.Request.Context())
	if err != nil {
		response.InternalError(c, "Gagal mengambil data pangkat")
		return
	}
	response.OK(c, "Berhasil mengambil data pangkat", ranks)
}
func (h *MasterDataHandler) GetRank(c *gin.Context) {
	rank, err := h.usecase.GetRank(c.Request.Context(), c.Param("id"))
	if err != nil {
		response.NotFound(c, "Pangkat tidak ditemukan")
		return
	}
	response.OK(c, "Berhasil mengambil detail pangkat", rank)
}
func (h *MasterDataHandler) CreateRank(c *gin.Context) {
	var rank entity.Rank
	if err := c.ShouldBindJSON(&rank); err != nil {
		response.BadRequest(c, err.Error())
		return
	}
	if err := h.usecase.CreateRank(c.Request.Context(), &rank); err != nil {
		response.InternalError(c, "Gagal melampirkan pangkat")
		return
	}
	response.Created(c, "Pangkat berhasil dibuat", rank)
}
func (h *MasterDataHandler) UpdateRank(c *gin.Context) {
	var rank entity.Rank
	if err := c.ShouldBindJSON(&rank); err != nil {
		response.BadRequest(c, err.Error())
		return
	}
	rank.ID = c.Param("id")
	if err := h.usecase.UpdateRank(c.Request.Context(), &rank); err != nil {
		response.InternalError(c, "Gagal memperbarui pangkat")
		return
	}
	response.OK(c, "Pangkat berhasil diperbarui", rank)
}
func (h *MasterDataHandler) DeleteRank(c *gin.Context) {
	if err := h.usecase.DeleteRank(c.Request.Context(), c.Param("id")); err != nil {
		response.InternalError(c, "Gagal menghapus pangkat")
		return
	}
	response.OK(c, "Pangkat berhasil dihapus", nil)
}

// --- Positions ---
func (h *MasterDataHandler) ListPositions(c *gin.Context) {
	positions, err := h.usecase.ListPositions(c.Request.Context())
	if err != nil {
		response.InternalError(c, "Gagal mengambil data jabatan")
		return
	}
	response.OK(c, "Berhasil mengambil data jabatan", positions)
}
func (h *MasterDataHandler) GetPosition(c *gin.Context) {
	pos, err := h.usecase.GetPosition(c.Request.Context(), c.Param("id"))
	if err != nil {
		response.NotFound(c, "Jabatan tidak ditemukan")
		return
	}
	response.OK(c, "Berhasil mengambil detail jabatan", pos)
}
func (h *MasterDataHandler) CreatePosition(c *gin.Context) {
	var pos entity.Position
	if err := c.ShouldBindJSON(&pos); err != nil {
		response.BadRequest(c, err.Error())
		return
	}
	if err := h.usecase.CreatePosition(c.Request.Context(), &pos); err != nil {
		response.InternalError(c, "Gagal membuat jabatan")
		return
	}
	response.Created(c, "Jabatan berhasil dibuat", pos)
}
func (h *MasterDataHandler) UpdatePosition(c *gin.Context) {
	var pos entity.Position
	if err := c.ShouldBindJSON(&pos); err != nil {
		response.BadRequest(c, err.Error())
		return
	}
	pos.ID = c.Param("id")
	if err := h.usecase.UpdatePosition(c.Request.Context(), &pos); err != nil {
		response.InternalError(c, "Gagal memperbarui jabatan")
		return
	}
	response.OK(c, "Jabatan berhasil diperbarui", pos)
}
func (h *MasterDataHandler) DeletePosition(c *gin.Context) {
	if err := h.usecase.DeletePosition(c.Request.Context(), c.Param("id")); err != nil {
		response.InternalError(c, "Gagal menghapus jabatan")
		return
	}
	response.OK(c, "Jabatan berhasil dihapus", nil)
}

// --- CareerTypes ---
func (h *MasterDataHandler) ListCareerTypes(c *gin.Context) {
	types, err := h.usecase.ListCareerTypes(c.Request.Context())
	if err != nil {
		response.InternalError(c, "Gagal mengambil data jenis jabatan")
		return
	}
	response.OK(c, "Berhasil mengambil data jenis jabatan", types)
}
func (h *MasterDataHandler) GetCareerType(c *gin.Context) {
	ct, err := h.usecase.GetCareerType(c.Request.Context(), c.Param("id"))
	if err != nil {
		response.NotFound(c, "Jenis jabatan tidak ditemukan")
		return
	}
	response.OK(c, "Berhasil mengambil detail jenis jabatan", ct)
}
func (h *MasterDataHandler) CreateCareerType(c *gin.Context) {
	var ct entity.CareerType
	if err := c.ShouldBindJSON(&ct); err != nil {
		response.BadRequest(c, err.Error())
		return
	}
	if err := h.usecase.CreateCareerType(c.Request.Context(), &ct); err != nil {
		response.InternalError(c, "Gagal membuat jenis jabatan")
		return
	}
	response.Created(c, "Jenis jabatan berhasil dibuat", ct)
}
func (h *MasterDataHandler) UpdateCareerType(c *gin.Context) {
	var ct entity.CareerType
	if err := c.ShouldBindJSON(&ct); err != nil {
		response.BadRequest(c, err.Error())
		return
	}
	ct.ID = c.Param("id")
	if err := h.usecase.UpdateCareerType(c.Request.Context(), &ct); err != nil {
		response.InternalError(c, "Gagal memperbarui jenis jabatan")
		return
	}
	response.OK(c, "Jenis jabatan berhasil diperbarui", ct)
}
func (h *MasterDataHandler) DeleteCareerType(c *gin.Context) {
	if err := h.usecase.DeleteCareerType(c.Request.Context(), c.Param("id")); err != nil {
		response.InternalError(c, "Gagal menghapus jenis jabatan")
		return
	}
	response.OK(c, "Jenis jabatan berhasil dihapus", nil)
}
