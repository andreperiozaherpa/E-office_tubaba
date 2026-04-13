package entity

import (
	"time"

	"github.com/andre/e-office-backend/pkg/utils"
)

// =============================
// OUTGOING LETTER (Surat Keluar TTE)
// =============================

type OutgoingLetter struct {
	ID               string          `json:"id" gorm:"type:char(36);primaryKey"`
	DraftID          *string         `json:"draft_id" gorm:"type:char(36);index"`
	NoSurat          string          `json:"no_surat" gorm:"type:varchar(100)"`
	Perihal          string          `json:"perihal" gorm:"type:varchar(500);not null"`
	TglTTE           string          `json:"tgl_tte" gorm:"type:date"`
	Penandatangan    string          `json:"penandatangan" gorm:"type:varchar(255)"`
	StatusDistribusi string          `json:"status_distribusi" gorm:"type:varchar(20);default:'pending'"` // pending | partial | completed
	Penerima         utils.JSONArray `json:"penerima" gorm:"type:json"`
	FileURL          string    `json:"file_url" gorm:"type:varchar(500)"`
	CreatedAt        time.Time `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt        time.Time `json:"updated_at" gorm:"autoUpdateTime"`

	// Relations
	Draft *DraftSurat `json:"draft,omitempty" gorm:"foreignKey:DraftID"`
}

func (OutgoingLetter) TableName() string { return "outgoing_letters" }
