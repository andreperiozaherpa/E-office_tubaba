package handler

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"time"

	"github.com/andre/e-office-backend/pkg/response"
	"github.com/gin-gonic/gin"
)

type UploadHandler struct{}

func NewUploadHandler() *UploadHandler {
	return &UploadHandler{}
}

func (h *UploadHandler) UploadFile(c *gin.Context) {
	// 1. Get file from form
	file, err := c.FormFile("file")
	if err != nil {
		response.BadRequest(c, "File tidak ditemukan dalam request")
		return
	}

	// 2. Determine folder (profiles/signatures/etc)
	folder := c.DefaultPostForm("folder", "general")

	// Create directory if not exists
	uploadDir := filepath.Join("uploads", folder)
	if _, err := os.Stat(uploadDir); os.IsNotExist(err) {
		os.MkdirAll(uploadDir, os.ModePerm)
	}

	// 3. Generate unique filename
	ext := filepath.Ext(file.Filename)
	uniqueID := fmt.Sprintf("%d", time.Now().UnixNano())
	newFilename := fmt.Sprintf("%s_%s%s", folder, uniqueID, ext)
	dst := filepath.Join(uploadDir, newFilename)

	// 4. Save file
	if err := c.SaveUploadedFile(file, dst); err != nil {
		response.InternalError(c, "Gagal menyimpan file: "+err.Error())
		return
	}

	// 5. Return filename (base name only) and full URL
	scheme := "http"
	if c.Request.TLS != nil {
		scheme = "https"
	}
	fullURL := fmt.Sprintf("%s://%s/uploads/%s/%s", scheme, c.Request.Host, folder, newFilename)

	response.OK(c, "File berhasil diunggah", gin.H{
		"file_url": fullURL,
		"filename": newFilename,
	})
}

// ServeFiles menyediakan akses statis ke folder uploads.
func ServeFiles(r *gin.Engine) {
	if _, err := os.Stat("uploads"); os.IsNotExist(err) {
		os.Mkdir("uploads", os.ModePerm)
	}
	r.StaticFS("/uploads", http.Dir("uploads"))
}
