package entity

import "time"

// =============================
// WORKFLOW TEMPLATE (Template Alur Koordinasi)
// =============================

type WorkflowTemplate struct {
	ID              string          `json:"id" gorm:"type:char(36);primaryKey"`
	Name            string          `json:"name" gorm:"type:varchar(255);not null"`
	Description     string          `json:"description" gorm:"type:text"`
	FinalSignerRole string          `json:"final_signer_role" gorm:"type:varchar(255)"`
	CreatedAt       time.Time       `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt       time.Time       `json:"updated_at" gorm:"autoUpdateTime"`

	// Relations
	Levels []ApprovalLevel `json:"levels,omitempty" gorm:"foreignKey:TemplateID;constraint:OnDelete:CASCADE"`
}

func (WorkflowTemplate) TableName() string { return "workflow_templates" }

// =============================
// APPROVAL LEVEL (Level dalam Template)
// =============================

type ApprovalLevel struct {
	ID         string    `json:"id" gorm:"type:char(36);primaryKey"`
	TemplateID string    `json:"template_id" gorm:"type:char(36);index;not null"`
	Urutan     int       `json:"urutan" gorm:"type:int;not null"`
	RoleName   string    `json:"role_name" gorm:"type:varchar(255);not null"`
	UserCode   string    `json:"user_code" gorm:"type:varchar(50)"`
	Type       string    `json:"type" gorm:"type:varchar(20);not null"` // draft | review | paraf | tte
	IsFinal    bool      `json:"is_final" gorm:"type:tinyint(1);default:0"`
	CreatedAt  time.Time `json:"created_at" gorm:"autoCreateTime"`
}

func (ApprovalLevel) TableName() string { return "approval_levels" }
