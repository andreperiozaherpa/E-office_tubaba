package middleware

import (
	"strings"

	"github.com/andre/e-office-backend/pkg/config"
	"github.com/andre/e-office-backend/pkg/response"
	"github.com/andre/e-office-backend/pkg/utils"
	"github.com/gin-gonic/gin"
)

// AuthMiddleware memvalidasi JWT token di Header Authorization.
func AuthMiddleware(cfg *config.Config) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			response.Unauthorized(c, "Authorization header diperlukan")
			c.Abort()
			return
		}

		// Format: "Bearer <token>"
		parts := strings.SplitN(authHeader, " ", 2)
		if !(len(parts) == 2 && parts[0] == "Bearer") {
			response.Unauthorized(c, "Format Authorization header harus 'Bearer <token>'")
			c.Abort()
			return
		}

		tokenString := parts[1]
		claims, err := utils.ValidateToken(tokenString, cfg.JWT.Secret)
		if err != nil {
			response.Unauthorized(c, "Token tidak valid atau kedaluwarsa")
			c.Abort()
			return
		}

		// Inject data user ke context agar bisa digunakan di handler lain
		c.Set("userID", claims.UserID)
		c.Set("roleID", claims.RoleID)

		c.Next()
	}
}
