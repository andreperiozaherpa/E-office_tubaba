package entity

import "time"

// =============================
// USER PLACEMENT (Riwayat Penempatan)
// =============================

type UserPlacement struct {
	ID               string     `json:"id" gorm:"type:char(36);primaryKey"`
	UserID           string     `json:"user_id" gorm:"type:char(36);index;not null"`
	OpdID            string     `json:"opd_id" gorm:"type:char(36);index;not null"`
	UptdID           *string    `json:"uptd_id" gorm:"type:char(36);index"`
	JabatanID        string     `json:"jabatan_id" gorm:"type:char(36);index;not null"`
	PangkatID        string     `json:"pangkat_id" gorm:"type:char(36);index;not null"`
	SkJabatanNumber  string     `json:"sk_jabatan_number" gorm:"type:varchar(100)"`
	SkJabatanDate    *time.Time `json:"sk_jabatan_date" gorm:"type:date"`
	SkJabatanTMT     *time.Time `json:"sk_jabatan_tmt" gorm:"type:date"`
	SkJabatanEndDate *time.Time `json:"sk_jabatan_end_date" gorm:"type:date"`
	SkFileJabatan    string     `json:"sk_file_jabatan" gorm:"type:varchar(255)"`
	SkFileJabatanURL string     `json:"sk_file_jabatan_url" gorm:"type:varchar(255)"`
	SkPangkatNumber  string     `json:"sk_pangkat_number" gorm:"type:varchar(100)"`
	SkPangkatDate    *time.Time `json:"sk_pangkat_date" gorm:"type:date"`
	SkPangkatTMT     *time.Time `json:"sk_pangkat_tmt" gorm:"type:date"`
	SkPangkatEndDate *time.Time `json:"sk_pangkat_end_date" gorm:"type:date"`
	SkFilePangkat    string     `json:"sk_file_pangkat" gorm:"type:varchar(255)"`
	SkFilePangkatURL string     `json:"sk_file_pangkat_url" gorm:"type:varchar(255)"`
	Description      string     `json:"description" gorm:"type:text"`
	IsCurrent        bool       `json:"is_current" gorm:"default:false"`
	CreatedAt        time.Time  `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt        time.Time  `json:"updated_at" gorm:"autoUpdateTime"`

	// Relations
	User     *User     `json:"user,omitempty" gorm:"foreignKey:UserID"`
	OPD      *OPD      `json:"opd,omitempty" gorm:"foreignKey:OpdID"`
	UPTD     *UPTD     `json:"uptd,omitempty" gorm:"foreignKey:UptdID"`
	Position *Position `json:"position,omitempty" gorm:"foreignKey:JabatanID"`
	Rank     *Rank     `json:"rank,omitempty" gorm:"foreignKey:PangkatID"`
}

func (UserPlacement) TableName() string { return "user_placements" }
