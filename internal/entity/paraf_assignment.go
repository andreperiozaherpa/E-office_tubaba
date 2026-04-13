package entity

import "time"

// =============================
// PARAF ASSIGNMENT (Penugasan Paraf/Koordinasi)
// =============================

// ParafAssignment menyimpan mapping antara level workflow dan user spesifik
// untuk suatu draf surat tertentu.
type ParafAssignment struct {
	ID        string    `json:"id" gorm:"type:char(36);primaryKey"`
	DraftID   string    `json:"draft_id" gorm:"type:char(36);index;not null"`
	Urutan    int       `json:"urutan" gorm:"type:int;not null"`
	UserID    string    `json:"user_id" gorm:"type:char(36);index;not null"`
	CreatedAt time.Time `json:"created_at" gorm:"autoCreateTime"`

	// Relations
	Draft *DraftSurat `json:"draft,omitempty" gorm:"foreignKey:DraftID;constraint:OnDelete:CASCADE"`
	User  *User       `json:"user,omitempty" gorm:"foreignKey:UserID"`
}

func (ParafAssignment) TableName() string { return "draft_paraf_assignments" }
