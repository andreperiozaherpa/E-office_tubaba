package entity

import "time"

// =============================
// UPTD (Unit Pelaksana Teknis Daerah)
// =============================

type UPTD struct {
	ID        string    `json:"id" gorm:"type:char(36);primaryKey"`
	Nama      string    `json:"nama" gorm:"type:varchar(255);not null"`
	Kode      string    `json:"kode" gorm:"type:varchar(50);uniqueIndex;not null"`
	Alamat    string    `json:"alamat" gorm:"type:text"`
	Telepon   string    `json:"telepon" gorm:"type:varchar(20)"`
	Email     string    `json:"email" gorm:"type:varchar(255)"`
	Status    string    `json:"status" gorm:"type:varchar(20);default:'active'"`
	Tipe      string    `json:"tipe" gorm:"type:varchar(20);default:'utama'"` // utama, pembantu
	OpdID     string    `json:"opd_id" gorm:"type:char(36);index;not null"`
	CreatedAt time.Time `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt time.Time `json:"updated_at" gorm:"autoUpdateTime"`

	// Relasi ke OPD induk
	ParentOPD *OPD `json:"parent_opd,omitempty" gorm:"foreignKey:OpdID"`
}

func (UPTD) TableName() string { return "uptds" }
