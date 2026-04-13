package handler

import (
	"strconv"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"github.com/andre/e-office-backend/pkg/response"
	"github.com/gin-gonic/gin"
)

type UserHandler struct {
	userUsecase usecase.UserUsecase
}

func NewUserHandler(u usecase.UserUsecase) *UserHandler {
	return &UserHandler{userUsecase: u}
}

func (h *UserHandler) List(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	perPage, _ := strconv.Atoi(c.DefaultQuery("per_page", "10"))

	users, total, err := h.userUsecase.List(c.Request.Context(), page, perPage)
	if err != nil {
		response.InternalError(c, "Gagal mengambil data user")
		return
	}

	totalPages := (int(total) + perPage - 1) / perPage

	response.SuccessWithMeta(c, "Berhasil mengambil data user", users, &response.Meta{
		Page:       page,
		PerPage:    perPage,
		Total:      total,
		TotalPages: totalPages,
	})
}

func (h *UserHandler) GetByID(c *gin.Context) {
	id := c.Param("id")
	user, err := h.userUsecase.GetByID(c.Request.Context(), id)
	if err != nil {
		response.NotFound(c, "User tidak ditemukan")
		return
	}
	response.OK(c, "Berhasil mengambil detail user", user)
}

func (h *UserHandler) Create(c *gin.Context) {
	var req struct {
		entity.User
		Password string `json:"password" binding:"required,min=6"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	if err := h.userUsecase.Create(c.Request.Context(), &req.User, req.Password); err != nil {
		response.InternalError(c, "Gagal membuat user baru")
		return
	}

	response.Created(c, "User berhasil dibuat", req.User)
}

func (h *UserHandler) Update(c *gin.Context) {
	id := c.Param("id")
	var user entity.User
	if err := c.ShouldBindJSON(&user); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	user.ID = id
	if err := h.userUsecase.Update(c.Request.Context(), &user); err != nil {
		response.InternalError(c, "Gagal memperbarui data user")
		return
	}

	response.OK(c, "User berhasil diperbarui", user)
}

func (h *UserHandler) Delete(c *gin.Context) {
	id := c.Param("id")
	if err := h.userUsecase.Delete(c.Request.Context(), id); err != nil {
		response.InternalError(c, "Gagal menghapus user")
		return
	}
	response.OK(c, "User berhasil dihapus", nil)
}

func (h *UserHandler) GetPlacementHistory(c *gin.Context) {
	userID := c.Param("id")
	history, err := h.userUsecase.GetPlacementHistory(c.Request.Context(), userID)
	if err != nil {
		response.InternalError(c, "Gagal mengambil riwayat penempatan")
		return
	}
	response.OK(c, "Berhasil mengambil riwayat penempatan", history)
}

func (h *UserHandler) PlaceUser(c *gin.Context) {
	userID := c.Param("id")
	var placement entity.UserPlacement
	if err := c.ShouldBindJSON(&placement); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	placement.UserID = userID
	if err := h.userUsecase.PlaceUser(c.Request.Context(), &placement); err != nil {
		response.InternalError(c, "Gagal memproses penempatan baru")
		return
	}

	response.OK(c, "Berhasil memproses penempatan user", placement)
}

func (h *UserHandler) UpdatePlacement(c *gin.Context) {
	userID := c.Param("id")
	placementID := c.Param("placement_id")
	var placement entity.UserPlacement
	if err := c.ShouldBindJSON(&placement); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	placement.ID = placementID
	placement.UserID = userID

	if err := h.userUsecase.UpdatePlacement(c.Request.Context(), &placement); err != nil {
		response.InternalError(c, "Gagal memperbarui data penempatan")
		return
	}

	response.OK(c, "Berhasil memperbarui data penempatan", placement)
}

func (h *UserHandler) ActivatePlacement(c *gin.Context) {
	userID := c.Param("id")
	placementID := c.Param("placement_id")

	if err := h.userUsecase.ActivatePlacement(c.Request.Context(), userID, placementID); err != nil {
		response.InternalError(c, "Gagal mengaktifkan penempatan")
		return
	}

	response.OK(c, "Penempatan berhasil diaktifkan", nil)
}
