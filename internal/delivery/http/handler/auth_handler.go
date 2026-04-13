package handler

import (
	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/internal/usecase"
	"github.com/andre/e-office-backend/pkg/response"
	"github.com/gin-gonic/gin"
)

type AuthHandler struct {
	authUsecase usecase.AuthUsecase
	userUsecase usecase.UserUsecase
}

// NewAuthHandler menciptakan instance baru dari AuthHandler.
func NewAuthHandler(u usecase.AuthUsecase, us usecase.UserUsecase) *AuthHandler {
	return &AuthHandler{authUsecase: u, userUsecase: us}
}

// Login menangani request login.
func (h *AuthHandler) Login(c *gin.Context) {
	var req entity.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, "Username dan password diperlukan")
		return
	}

	res, err := h.authUsecase.Login(c.Request.Context(), &req)
	if err != nil {
		response.Unauthorized(c, err.Error())
		return
	}

	response.OK(c, "Login berhasil", res)
}

// Refresh menangani request pembaharuan token.
func (h *AuthHandler) Refresh(c *gin.Context) {
	var req struct {
		RefreshToken string `json:"refresh_token" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, "Refresh token diperlukan")
		return
	}

	accessToken, err := h.authUsecase.RefreshToken(c.Request.Context(), req.RefreshToken)
	if err != nil {
		response.Unauthorized(c, err.Error())
		return
	}

	response.OK(c, "Token berhasil diperbaharui", gin.H{
		"access_token": accessToken,
	})
}

// Me menangani request untuk profil user yang sedang login.
func (h *AuthHandler) Me(c *gin.Context) {
	userID, _ := c.Get("userID")

	user, err := h.authUsecase.GetCurrentUser(c.Request.Context(), userID.(string))
	if err != nil {
		response.InternalError(c, "Gagal memuat profil")
		return
	}

	response.OK(c, "Berhasil memuat profil", user)
}

// RegisterFCMToken mendaftarkan token untuk push notifikasi.
func (h *AuthHandler) RegisterFCMToken(c *gin.Context) {
	var req struct {
		Token string `json:"token" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, "Token diperlukan")
		return
	}

	userID, _ := c.Get("userID")
	if err := h.userUsecase.UpdateFCMToken(c.Request.Context(), userID.(string), req.Token); err != nil {
		response.InternalError(c, "Gagal mendaftarkan token")
		return
	}

	response.OK(c, "Token berhasil didaftarkan", nil)
}
