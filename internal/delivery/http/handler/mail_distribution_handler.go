package handler

import (
	"strconv"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"github.com/andre/e-office-backend/pkg/response"
	"github.com/gin-gonic/gin"
)

type MailDistributionHandler struct {
	usecase usecase.MailDistributionUsecase
}

func NewMailDistributionHandler(u usecase.MailDistributionUsecase) *MailDistributionHandler {
	return &MailDistributionHandler{usecase: u}
}

// ListIncoming menangani halaman daftar surat masuk.
func (h *MailDistributionHandler) ListIncoming(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))

	letters, total, err := h.usecase.ListIncoming(c.Request.Context(), page, limit)
	if err != nil {
		response.InternalError(c, err.Error())
		return
	}

	response.OK(c, "Berhasil memuat surat masuk", gin.H{
		"data":  letters,
		"total": total,
		"page":  page,
		"limit": limit,
	})
}

// RegisterLetter mendaftarkan surat masuk baru.
func (h *MailDistributionHandler) RegisterLetter(c *gin.Context) {
	var letter entity.IncomingLetter
	if err := c.ShouldBindJSON(&letter); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	userID, _ := c.Get("userID")
	letter.RegisteredBy = userID.(string)

	if err := h.usecase.RegisterLetter(c.Request.Context(), &letter); err != nil {
		response.InternalError(c, err.Error())
		return
	}

	response.OK(c, "Surat masuk berhasil didaftarkan", letter)
}

// ProcessDisposition memproses disposisi surat masuk.
func (h *MailDistributionHandler) ProcessDisposition(c *gin.Context) {
	letterID := c.Param("id")
	var disp entity.Disposition
	if err := c.ShouldBindJSON(&disp); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	userID, _ := c.Get("userID")
	disp.Oleh = userID.(string)

	if err := h.usecase.ProcessDisposition(c.Request.Context(), letterID, &disp); err != nil {
		response.InternalError(c, err.Error())
		return
	}

	response.OK(c, "Disposisi berhasil dikirim", nil)
}

// ListOutgoing menangani halaman daftar surat keluar yang sudah TTE.
func (h *MailDistributionHandler) ListOutgoing(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))

	letters, total, err := h.usecase.ListOutgoing(c.Request.Context(), page, limit)
	if err != nil {
		response.InternalError(c, err.Error())
		return
	}

	response.OK(c, "Berhasil memuat surat keluar", gin.H{
		"data":  letters,
		"total": total,
		"page":  page,
		"limit": limit,
	})
}

// DeleteIncoming menghapus registrasi surat masuk.
func (h *MailDistributionHandler) DeleteIncoming(c *gin.Context) {
	id := c.Param("id")
	if err := h.usecase.DeleteIncoming(c.Request.Context(), id); err != nil {
		response.InternalError(c, "Gagal menghapus surat masuk")
		return
	}
	response.OK(c, "Surat masuk berhasil dihapus", nil)
}

// DistributeLetter mendistribusikan surat keluar ke OPD target secara manual.
func (h *MailDistributionHandler) DistributeLetter(c *gin.Context) {
	id := c.Param("id")
	var req struct {
		TargetOpdIDs []string `json:"target_opd_ids" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	if err := h.usecase.DistributeLetter(c.Request.Context(), id, req.TargetOpdIDs); err != nil {
		response.InternalError(c, err.Error())
		return
	}

	response.OK(c, "Surat berhasil didistribusikan ke unit kerja tujuan", nil)
}
