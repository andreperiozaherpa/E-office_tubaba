package handler

import (
	"strconv"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"github.com/andre/e-office-backend/pkg/response"
	"github.com/gin-gonic/gin"
)

type MailDraftHandler struct {
	mailUsecase usecase.MailDraftUsecase
}

func NewMailDraftHandler(u usecase.MailDraftUsecase) *MailDraftHandler {
	return &MailDraftHandler{mailUsecase: u}
}

func (h *MailDraftHandler) List(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	perPage, _ := strconv.Atoi(c.DefaultQuery("per_page", "10"))

	drafts, total, err := h.mailUsecase.List(c.Request.Context(), page, perPage)
	if err != nil {
		response.InternalError(c, "Gagal mengambil data draf")
		return
	}

	totalPages := (int(total) + perPage - 1) / perPage

	response.SuccessWithMeta(c, "Berhasil mengambil data draf", drafts, &response.Meta{
		Page:       page,
		PerPage:    perPage,
		Total:      total,
		TotalPages: totalPages,
	})
}

func (h *MailDraftHandler) GetByID(c *gin.Context) {
	id := c.Param("id")
	draft, err := h.mailUsecase.GetByID(c.Request.Context(), id)
	if err != nil {
		response.NotFound(c, "Draf tidak ditemukan")
		return
	}
	response.OK(c, "Berhasil mengambil detail draf", draft)
}

func (h *MailDraftHandler) Create(c *gin.Context) {
	var draft entity.DraftSurat
	if err := c.ShouldBindJSON(&draft); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	userID, _ := c.Get("userID")
	draft.CreatedBy = userID.(string)

	if err := h.mailUsecase.Create(c.Request.Context(), &draft); err != nil {
		response.InternalError(c, "Gagal membuat draf baru")
		return
	}

	response.Created(c, "Draf berhasil dibuat", draft)
}

func (h *MailDraftHandler) AssignUsers(c *gin.Context) {
	id := c.Param("id")
	var req struct {
		Assignments []entity.ParafAssignment `json:"assignments" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	if err := h.mailUsecase.AssignUntukParaf(c.Request.Context(), id, req.Assignments); err != nil {
		response.InternalError(c, err.Error())
		return
	}

	response.OK(c, "Berhasil menyimpan pengaturan pejabat untuk draf", nil)
}

func (h *MailDraftHandler) GetAssignments(c *gin.Context) {
	id := c.Param("id")
	assignments, err := h.mailUsecase.GetAssignments(c.Request.Context(), id)
	if err != nil {
		response.InternalError(c, "Gagal mengambil data penugasan")
		return
	}
	response.OK(c, "Berhasil mengambil data penugasan pejabat", assignments)
}

func (h *MailDraftHandler) Submit(c *gin.Context) {
	id := c.Param("id")
	if err := h.mailUsecase.SubmitForReview(c.Request.Context(), id); err != nil {
		response.InternalError(c, err.Error())
		return
	}
	response.OK(c, "Draf berhasil diajukan untuk review", nil)
}

func (h *MailDraftHandler) Review(c *gin.Context) {
	id := c.Param("id")
	var req struct {
		Action            string   `json:"action" binding:"required"` // APPROVE | REVISE
		Note              *string  `json:"note"`
		InstructionPoints []string `json:"instruction_points"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	if err := h.mailUsecase.ReviewDraft(c.Request.Context(), id, req.Action, req.Note, req.InstructionPoints); err != nil {
		response.InternalError(c, err.Error())
		return
	}

	response.OK(c, "Berhasil memproses review", nil)
}

func (h *MailDraftHandler) Update(c *gin.Context) {
	id := c.Param("id")
	var draft entity.DraftSurat
	if err := c.ShouldBindJSON(&draft); err != nil {
		response.BadRequest(c, err.Error())
		return
	}
	draft.ID = id

	if err := h.mailUsecase.Update(c.Request.Context(), &draft); err != nil {
		response.InternalError(c, "Gagal memperbarui draf")
		return
	}
	response.OK(c, "Draf berhasil diperbarui", draft)
}

func (h *MailDraftHandler) Delete(c *gin.Context) {
	id := c.Param("id")
	if err := h.mailUsecase.Delete(c.Request.Context(), id); err != nil {
		response.InternalError(c, "Gagal menghapus draf")
		return
	}
	response.OK(c, "Draf berhasil dihapus", nil)
}

func (h *MailDraftHandler) Sign(c *gin.Context) {
	id := c.Param("id")
	var req struct {
		SignedFileURL string `json:"signed_file_url" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	if err := h.mailUsecase.SignDocument(c.Request.Context(), id, req.SignedFileURL); err != nil {
		response.InternalError(c, err.Error())
		return
	}

	response.OK(c, "Dokumen berhasil ditandatangani secara elektronik", nil)
}
