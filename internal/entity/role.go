package entity

import (
	"time"

	"github.com/andre/e-office-backend/pkg/utils"
)

// =============================
// ROLE (dengan Permission untuk RBAC)
// =============================

// Role merepresentasikan hak akses dalam sistem RBAC.
type Role struct {
	ID          string          `json:"id" gorm:"type:char(36);primaryKey"`
	Name        string          `json:"name" gorm:"type:varchar(100);not null"`
	Code        string          `json:"code" gorm:"type:varchar(20);uniqueIndex;not null"`
	Description string          `json:"description" gorm:"type:text"`
	Status      string          `json:"status" gorm:"type:varchar(20);default:'active'"`
	Permissions utils.JSONArray `json:"permissions" gorm:"type:json"`
	CreatedAt   time.Time `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt   time.Time `json:"updated_at" gorm:"autoUpdateTime"`
}

func (Role) TableName() string { return "roles" }

// HasPermission mengecek apakah role memiliki permission tertentu.
func (r *Role) HasPermission(perm string) bool {
	for _, p := range r.Permissions {
		if p == perm {
			return true
		}
	}
	return false
}
