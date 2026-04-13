package entity

import "time"

// =============================
// POSITION (Jabatan)
// =============================

type Position struct {
	ID       string    `json:"id" gorm:"type:char(36);primaryKey"`
	Name     string    `json:"name" gorm:"type:varchar(255);not null"`
	Type     string    `json:"type" gorm:"type:varchar(20);not null"` // struktural | fungsional
	Level    string    `json:"level" gorm:"type:varchar(50)"`
	SubLevel string    `json:"sub_level" gorm:"type:varchar(50)"`
	Status   string    `json:"status" gorm:"type:varchar(20);default:'active'"`
	CreatedAt time.Time `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt time.Time `json:"updated_at" gorm:"autoUpdateTime"`
}

func (Position) TableName() string { return "positions" }
