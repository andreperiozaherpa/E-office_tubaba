package entity

import "time"

// =============================
// RANK (Pangkat / Golongan)
// =============================

type Rank struct {
	ID          string    `json:"id" gorm:"type:char(36);primaryKey"`
	Name        string    `json:"name" gorm:"type:varchar(100);not null"`
	Golongan    string    `json:"golongan" gorm:"type:varchar(10);not null"`
	Ruang       string    `json:"ruang" gorm:"type:varchar(10);not null"`
	Description string    `json:"description" gorm:"type:text"`
	CreatedAt   time.Time `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt   time.Time `json:"updated_at" gorm:"autoUpdateTime"`
}

func (Rank) TableName() string { return "ranks" }
