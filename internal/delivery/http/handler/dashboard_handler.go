package handler

import (
	"github.com/andre/e-office-backend/internal/usecase"
	"github.com/andre/e-office-backend/pkg/response"
	"github.com/gin-gonic/gin"
)

type DashboardHandler struct {
	usecase usecase.DashboardUsecase
}

func NewDashboardHandler(u usecase.DashboardUsecase) *DashboardHandler {
	return &DashboardHandler{usecase: u}
}

// GetStats mengambil statistik ringkasan pengguna saat ini.
func (h *DashboardHandler) GetStats(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		response.Unauthorized(c, "Akses ditolak")
		return
	}

	stats, err := h.usecase.GetStats(c.Request.Context(), userID.(string))
	if err != nil {
		response.InternalError(c, err.Error())
		return
	}

	response.OK(c, "Berhasil memuat statistik dashboard", stats)
}
