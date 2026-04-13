package handler

import (
	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"github.com/andre/e-office-backend/pkg/response"
	"github.com/gin-gonic/gin"
)

type MailConfigHandler struct {
	usecase usecase.MailConfigUsecase
}

func NewMailConfigHandler(u usecase.MailConfigUsecase) *MailConfigHandler {
	return &MailConfigHandler{usecase: u}
}

// Categories
func (h *MailConfigHandler) ListCategories(c *gin.Context) {
	cats, err := h.usecase.ListCategories(c.Request.Context())
	if err != nil {
		response.InternalError(c, err.Error())
		return
	}
	response.OK(c, "Berhasil mengambil kategori surat", cats)
}

func (h *MailConfigHandler) CreateCategory(c *gin.Context) {
	var cat entity.MailCategory
	if err := c.ShouldBindJSON(&cat); err != nil {
		response.BadRequest(c, err.Error())
		return
	}
	if err := h.usecase.CreateCategory(c.Request.Context(), &cat); err != nil {
		response.InternalError(c, err.Error())
		return
	}
	response.Created(c, "Kategori berhasil dibuat", cat)
}

// Workflow Templates
func (h *MailConfigHandler) ListTemplates(c *gin.Context) {
	tmpls, err := h.usecase.ListTemplates(c.Request.Context())
	if err != nil {
		response.InternalError(c, err.Error())
		return
	}
	response.OK(c, "Berhasil mengambil template alur", tmpls)
}

func (h *MailConfigHandler) GetTemplate(c *gin.Context) {
	id := c.Param("id")
	tmpl, err := h.usecase.GetTemplate(c.Request.Context(), id)
	if err != nil {
		response.NotFound(c, "Template tidak ditemukan")
		return
	}
	response.OK(c, "Berhasil mengambil detail template", tmpl)
}

func (h *MailConfigHandler) CreateTemplate(c *gin.Context) {
	var tmpl entity.WorkflowTemplate
	if err := c.ShouldBindJSON(&tmpl); err != nil {
		response.BadRequest(c, err.Error())
		return
	}
	if err := h.usecase.CreateTemplate(c.Request.Context(), &tmpl); err != nil {
		response.InternalError(c, err.Error())
		return
	}
	response.Created(c, "Template berhasil dibuat", tmpl)
}

func (h *MailConfigHandler) UpdateCategory(c *gin.Context) {
	id := c.Param("id")
	var cat entity.MailCategory
	if err := c.ShouldBindJSON(&cat); err != nil {
		response.BadRequest(c, err.Error())
		return
	}
	cat.ID = id
	if err := h.usecase.UpdateCategory(c.Request.Context(), &cat); err != nil {
		response.InternalError(c, err.Error())
		return
	}
	response.OK(c, "Kategori berhasil diperbarui", cat)
}

func (h *MailConfigHandler) DeleteCategory(c *gin.Context) {
	id := c.Param("id")
	if err := h.usecase.DeleteCategory(c.Request.Context(), id); err != nil {
		response.InternalError(c, err.Error())
		return
	}
	response.OK(c, "Kategori berhasil dihapus", nil)
}

func (h *MailConfigHandler) UpdateTemplate(c *gin.Context) {
	id := c.Param("id")
	var tmpl entity.WorkflowTemplate
	if err := c.ShouldBindJSON(&tmpl); err != nil {
		response.BadRequest(c, err.Error())
		return
	}
	tmpl.ID = id
	if err := h.usecase.UpdateTemplate(c.Request.Context(), &tmpl); err != nil {
		response.InternalError(c, err.Error())
		return
	}
	response.OK(c, "Template berhasil diperbarui", tmpl)
}

func (h *MailConfigHandler) DeleteTemplate(c *gin.Context) {
	id := c.Param("id")
	if err := h.usecase.DeleteTemplate(c.Request.Context(), id); err != nil {
		response.InternalError(c, err.Error())
		return
	}
	response.OK(c, "Template berhasil dihapus", nil)
}
