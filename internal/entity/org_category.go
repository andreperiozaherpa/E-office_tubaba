package entity

import "time"

// =============================
// ORG CATEGORY (Kategori Organisasi)
// =============================

type OrgCategory struct {
	ID          string    `json:"id" gorm:"type:char(36);primaryKey"`
	Name        string    `json:"name" gorm:"type:varchar(100);not null"`
	Description string    `json:"description" gorm:"type:text"`
	CreatedAt   time.Time `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt   time.Time `json:"updated_at" gorm:"autoUpdateTime"`
}

func (OrgCategory) TableName() string { return "org_categories" }
