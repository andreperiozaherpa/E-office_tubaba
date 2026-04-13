package entity

import (
	"time"

	"github.com/andre/e-office-backend/pkg/utils"
)

// =============================
// DISPOSITION (Disposisi)
// =============================

type Disposition struct {
	ID        string          `json:"id" gorm:"type:char(36);primaryKey"`
	LetterID  string          `json:"letter_id" gorm:"type:char(36);index;not null"`
	Kepada    utils.JSONArray `json:"kepada" gorm:"type:json"`
	Instruksi utils.JSONArray `json:"instruksi" gorm:"type:json"`
	Catatan   string    `json:"catatan" gorm:"type:text"`
	Tanggal   string    `json:"tanggal" gorm:"type:date;not null"`
	Oleh      string    `json:"oleh" gorm:"type:char(36);index;not null"`
	CreatedAt time.Time `json:"created_at" gorm:"autoCreateTime"`

	// Relations
	ByUser *User `json:"by_user,omitempty" gorm:"foreignKey:Oleh"`
}

func (Disposition) TableName() string { return "dispositions" }
