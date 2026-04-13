package middleware

import (
	"context"

	"github.com/andre/e-office-backend/internal/usecase"
	"github.com/andre/e-office-backend/pkg/response"
	"github.com/gin-gonic/gin"
)

// RBACMiddleware mengecek apakah role user memiliki permission tertentu.
func RBACMiddleware(repo usecase.RoleRepository, permission string) gin.HandlerFunc {
	return func(c *gin.Context) {
		roleID, exists := c.Get("roleID")
		if !exists {
			response.Unauthorized(c, "Role ID tidak ditemukan")
			c.Abort()
			return
		}

		// Ambil data role beserta permissions dari database
		role, err := repo.FindByID(context.Background(), roleID.(string))
		if err != nil {
			response.Forbidden(c, "Gagal mendapatkan izin akses")
			c.Abort()
			return
		}

		// Bypass jika role adalah super_admin
		if role.Code == "super_admin" {
			c.Next()
			return
		}

		// Cek apakah permission ada dalam list role
		if !role.HasPermission(permission) {
			response.Forbidden(c, "Anda tidak memiliki izin: "+permission)
			c.Abort()
			return
		}

		c.Next()
	}
}
