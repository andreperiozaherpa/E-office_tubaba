package entity

import "time"

// =============================
// USER
// =============================

// User merepresentasikan pegawai dalam sistem E-Office.
type User struct {
	ID           string    `json:"id" gorm:"type:char(36);primaryKey"`
	Username     string    `json:"username" gorm:"type:varchar(100);uniqueIndex;not null"`
	Name         string    `json:"name" gorm:"type:varchar(255);not null"`
	NIP          string    `json:"nip" gorm:"column:nip;type:varchar(30);uniqueIndex;not null"`
	Email        string    `json:"email" gorm:"type:varchar(255);uniqueIndex;not null"`
	PasswordHash string    `json:"-" gorm:"type:varchar(255);not null"`
	RoleID       string    `json:"role_id" gorm:"type:char(36);index"`
	JabatanID    string    `json:"jabatan_id" gorm:"type:char(36);index"`
	PangkatID    string    `json:"pangkat_id" gorm:"type:char(36);index"`
	OpdID        string    `json:"opd_id" gorm:"type:char(36);index"`
	UptdID       *string   `json:"uptd_id" gorm:"type:char(36);index"`
	ProfileImg      *string   `json:"profile_img" gorm:"type:varchar(500)"`
	SignatureImg    *string   `json:"signature_img" gorm:"type:varchar(500)"`
	URLProfileImg   *string   `json:"url_profile_img" gorm:"type:varchar(500)"`
	URLSignature    *string   `json:"url_signature" gorm:"type:varchar(500)"`
	FCMToken        *string   `json:"fcm_token" gorm:"column:fcm_token;type:varchar(500)"`
	Status       string    `json:"status" gorm:"type:varchar(20);default:'active'"`
	CreatedAt    time.Time `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt    time.Time `json:"updated_at" gorm:"autoUpdateTime"`

	// Relations (preload)
	Role     *Role     `json:"role,omitempty" gorm:"foreignKey:RoleID"`
	Position *Position `json:"position,omitempty" gorm:"foreignKey:JabatanID"`
	Rank     *Rank     `json:"rank,omitempty" gorm:"foreignKey:PangkatID"`
	OPD      *OPD      `json:"opd,omitempty" gorm:"foreignKey:OpdID"`
	UPTD     *UPTD     `json:"uptd,omitempty" gorm:"foreignKey:UptdID"`
}

// TableName mengembalikan nama tabel di MySQL.
func (User) TableName() string { return "users" }

// UserResponse adalah versi "bersih" dari User untuk dikirim sebagai response API.
type UserResponse struct {
	ID           string  `json:"id"`
	Username     string  `json:"username"`
	Name         string  `json:"name"`
	NIP          string  `json:"nip"`
	Email        string  `json:"email"`
	RoleID       string  `json:"role_id"`
	JabatanID    string  `json:"jabatan_id"`
	PangkatID    string  `json:"pangkat_id"`
	OpdID        string  `json:"opd_id"`
	UptdID       *string `json:"uptd_id"`
	ProfileImg      *string `json:"profile_img"`
	SignatureImg    *string `json:"signature_img"`
	URLProfileImg   *string `json:"url_profile_img"`
	URLSignature    *string `json:"url_signature"`
	Status          string  `json:"status"`

	// Relations (dikirim jika di-preload)
	Role     *Role     `json:"role,omitempty"`
	Position *Position `json:"position,omitempty"`
	Rank     *Rank     `json:"rank,omitempty"`
	OPD      *OPD      `json:"opd,omitempty"`
	UPTD     *UPTD     `json:"uptd,omitempty"`
}
