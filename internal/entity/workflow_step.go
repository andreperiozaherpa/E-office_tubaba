package entity

import (
	"time"

	"github.com/andre/e-office-backend/pkg/utils"
)

// =============================
// WORKFLOW STEP (Langkah Paraf/Koordinasi)
// =============================

type WorkflowStep struct {
	ID                string          `json:"id" gorm:"type:char(36);primaryKey"`
	DraftID           string          `json:"draft_id" gorm:"type:char(36);index;not null"`
	UserID            string          `json:"user_id" gorm:"type:char(36);index;not null"`
	Name              string          `json:"name" gorm:"type:varchar(255);not null"`
	Role              string          `json:"role" gorm:"type:varchar(255);not null"`
	Status            string          `json:"status" gorm:"type:varchar(20);default:'pending'"` // ParafStatus
	Metadata          *string         `json:"metadata" gorm:"type:text"`
	IsTTE             bool            `json:"is_tte" gorm:"type:tinyint(1);default:0"`
	NoteTitle         *string         `json:"note_title" gorm:"type:varchar(255)"`
	InstructionPoints utils.JSONArray `json:"instruction_points" gorm:"type:json"`
	ActionAt          *time.Time `json:"action_at" gorm:"type:datetime"`
	Urutan            int        `json:"urutan" gorm:"type:int;not null"`
	CreatedAt         time.Time  `json:"created_at" gorm:"autoCreateTime"`

	// Relations
	User *User `json:"user,omitempty" gorm:"foreignKey:UserID"`
}

func (WorkflowStep) TableName() string { return "workflow_steps" }
