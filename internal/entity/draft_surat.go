package entity

import "time"

// =============================
// DRAFT SURAT (Naskah Dinas)
// =============================

type DraftSurat struct {
	ID            string    `json:"id" gorm:"type:char(36);primaryKey"`
	NomorSurat    string    `json:"nomor_surat" gorm:"type:varchar(100)"`
	Perihal       string    `json:"perihal" gorm:"type:varchar(500);not null"`
	Kategori      string    `json:"kategori" gorm:"type:varchar(50);not null"`
	Tanggal       string    `json:"tanggal" gorm:"type:date"`
	TemplateID    string    `json:"template_id" gorm:"type:char(36);index"`
	Visualisasi   bool      `json:"visualisasi" gorm:"type:tinyint(1);default:0"`
	FileURL       *string   `json:"file_url" gorm:"type:varchar(500)"`
	Status        string    `json:"status" gorm:"type:varchar(20);default:'draft'"` // DraftStatus
	Progress      int       `json:"progress" gorm:"type:int;default:0"`
	PosisiSaatIni string    `json:"posisi_saat_ini" gorm:"type:varchar(255)"`
	LastUpdate    time.Time `json:"last_update" gorm:"autoUpdateTime"`
	CreatedBy     string    `json:"created_by" gorm:"type:char(36);index;not null"`
	CreatedAt     time.Time `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt     time.Time `json:"updated_at" gorm:"autoUpdateTime"`

	// Relations
	Creator          *User             `json:"creator,omitempty" gorm:"foreignKey:CreatedBy"`
	WorkflowTemplate *WorkflowTemplate `json:"workflow_template,omitempty" gorm:"foreignKey:TemplateID"`
	WorkflowSteps    []WorkflowStep    `json:"workflow,omitempty" gorm:"foreignKey:DraftID;constraint:OnDelete:CASCADE"`
}

func (DraftSurat) TableName() string { return "draft_surats" }
