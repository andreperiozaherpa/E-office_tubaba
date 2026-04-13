package entity

import "time"

// =============================
// INCOMING LETTER (Surat Masuk)
// =============================

type IncomingLetter struct {
	ID           string    `json:"id" gorm:"type:char(36);primaryKey"`
	NoSuratAsli  string    `json:"no_surat_asli" gorm:"type:varchar(100);not null"`
	Pengirim     string    `json:"pengirim" gorm:"type:varchar(255);not null"`
	Perihal      string    `json:"perihal" gorm:"type:varchar(500);not null"`
	TglTerima    string    `json:"tgl_terima" gorm:"type:date;not null"`
	TglSurat     string    `json:"tgl_surat" gorm:"type:date;not null"`
	Sifat        string    `json:"sifat" gorm:"type:varchar(20);not null"` // Biasa | Penting | Rahasia
	FileURL      *string   `json:"file_url" gorm:"type:varchar(500)"`
	Status       string    `json:"status" gorm:"type:varchar(20);default:'registered'"` // registered | dispositioned | archived
	TujuanSurat  string    `json:"tujuan_surat" gorm:"type:varchar(255)"`
	RegisteredBy string    `json:"registered_by" gorm:"type:char(36);index"`
	CreatedAt    time.Time `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt    time.Time `json:"updated_at" gorm:"autoUpdateTime"`

	// Relations
	Dispositions []Disposition `json:"dispositions,omitempty" gorm:"foreignKey:LetterID;constraint:OnDelete:CASCADE"`
	Registrar    *User         `json:"registrar,omitempty" gorm:"foreignKey:RegisteredBy"`
}

func (IncomingLetter) TableName() string { return "incoming_letters" }
