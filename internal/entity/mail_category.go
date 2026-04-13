package entity

import "time"

// =============================
// MAIL CATEGORY (Kategori Surat)
// =============================

type MailCategory struct {
	ID        string    `json:"id" gorm:"type:char(36);primaryKey"`
	Nama      string    `json:"nama" gorm:"type:varchar(100);not null"`
	Kode      string    `json:"kode" gorm:"type:varchar(50);uniqueIndex;not null"`
	Deskripsi string    `json:"deskripsi" gorm:"type:text"`
	Status    string    `json:"status" gorm:"type:varchar(20);default:'active'"`
	CreatedAt time.Time `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt time.Time `json:"updated_at" gorm:"autoUpdateTime"`
}

func (MailCategory) TableName() string { return "mail_categories" }
