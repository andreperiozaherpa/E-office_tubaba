package entity

import "time"

// =============================
// OPD (Organisasi Perangkat Daerah)
// =============================

type OPD struct {
	ID        string    `json:"id" gorm:"type:char(36);primaryKey"`
	Nama      string    `json:"nama" gorm:"type:varchar(255);not null"`
	Kode      string    `json:"kode" gorm:"type:varchar(50);uniqueIndex;not null"`
	Alamat    string    `json:"alamat" gorm:"type:text"`
	Telepon   string    `json:"telepon" gorm:"type:varchar(20)"`
	Email     string    `json:"email" gorm:"type:varchar(255)"`
	Website   *string   `json:"website" gorm:"type:varchar(500)"`
	Status    string    `json:"status" gorm:"type:varchar(20);default:'active'"`
	ParentID  *string   `json:"parent_id" gorm:"type:char(36);index"`
	CreatedAt time.Time `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt time.Time `json:"updated_at" gorm:"autoUpdateTime"`

	// Self-referencing relation (OPD bisa punya sub-OPD)
	Parent   *OPD  `json:"parent,omitempty" gorm:"foreignKey:ParentID"`
	Children []OPD `json:"children,omitempty" gorm:"foreignKey:ParentID"`
}

func (OPD) TableName() string { return "opds" }
