package response

import (
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
)

// Response adalah struktur standar untuk semua API response.
type Response struct {
	Success bool        `json:"success"`
	Message string      `json:"message"`
	Data    interface{} `json:"data,omitempty"`
	Debug   interface{} `json:"debug,omitempty"`
	Meta    *Meta       `json:"meta,omitempty"`
}

// Meta berisi informasi pagination.
type Meta struct {
	Page       int   `json:"page"`
	PerPage    int   `json:"per_page"`
	Total      int64 `json:"total"`
	TotalPages int   `json:"total_pages"`
}

// Success mengirim response sukses dengan data.
func Success(c *gin.Context, statusCode int, message string, data interface{}) {
	c.JSON(statusCode, Response{
		Success: true,
		Message: message,
		Data:    data,
	})
}

// SuccessWithMeta mengirim response sukses dengan data dan pagination.
func SuccessWithMeta(c *gin.Context, message string, data interface{}, meta *Meta) {
	c.JSON(http.StatusOK, Response{
		Success: true,
		Message: message,
		Data:    data,
		Meta:    meta,
	})
}

// Created mengirim response 201 Created.
func Created(c *gin.Context, message string, data interface{}) {
	Success(c, http.StatusCreated, message, data)
}

// OK mengirim response 200 OK.
func OK(c *gin.Context, message string, data interface{}) {
	Success(c, http.StatusOK, message, data)
}

// Error mengirim response error.
func Error(c *gin.Context, statusCode int, message string, errs ...error) {
	var debug interface{}
	if os.Getenv("APP_ENV") == "development" && len(errs) > 0 && errs[0] != nil {
		debug = errs[0].Error()
	}

	c.JSON(statusCode, Response{
		Success: false,
		Message: message,
		Debug:   debug,
	})
}

// BadRequest mengirim response 400.
func BadRequest(c *gin.Context, message string, errs ...error) {
	Error(c, http.StatusBadRequest, message, errs...)
}

// Unauthorized mengirim response 401.
func Unauthorized(c *gin.Context, message string, errs ...error) {
	Error(c, http.StatusUnauthorized, message, errs...)
}

// Forbidden mengirim response 403.
func Forbidden(c *gin.Context, message string, errs ...error) {
	Error(c, http.StatusForbidden, message, errs...)
}

// NotFound mengirim response 404.
func NotFound(c *gin.Context, message string, errs ...error) {
	Error(c, http.StatusNotFound, message, errs...)
}

// InternalError mengirim response 500.
func InternalError(c *gin.Context, message string, errs ...error) {
	Error(c, http.StatusInternalServerError, message, errs...)
}
