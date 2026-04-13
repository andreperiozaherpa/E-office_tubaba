package main

import (
	"fmt"
	"log"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/pkg/config"
	"github.com/andre/e-office-backend/pkg/database"
)

func main() {
	// 1. Load configuration
	cfg := config.LoadConfig()
	fmt.Println("🚀 [MIGRATION] Menjalankan Auto-Migrate Database...")

	// 2. Database connection
	db := database.NewMySQLConnection(&cfg.Database)

	// 3. Execute Auto Migration
	err := db.AutoMigrate(
		&entity.Role{}, &entity.Rank{}, &entity.Position{}, &entity.CareerType{},
		&entity.OrgCategory{}, &entity.OPD{}, &entity.UPTD{}, &entity.User{},
		&entity.MailCategory{}, &entity.WorkflowTemplate{}, &entity.ApprovalLevel{},
		&entity.DraftSurat{}, &entity.WorkflowStep{}, &entity.ParafAssignment{},
		&entity.IncomingLetter{}, &entity.Disposition{}, &entity.OutgoingLetter{},
		&entity.UserPlacement{},
	)

	if err != nil {
		log.Fatalf("❌ Gagal melakukan migrasi database: %v", err)
	}

	// 4. Force explicit migration for Clean up and UPTD type
	db.Exec("ALTER TABLE user_placements DROP COLUMN IF EXISTS start_date, DROP COLUMN IF EXISTS end_date, DROP COLUMN IF EXISTS sk_number, DROP COLUMN IF EXISTS sk_date;")
	db.Exec("ALTER TABLE uptds ADD COLUMN IF NOT EXISTS tipe VARCHAR(20) DEFAULT 'utama' AFTER status;")

	fmt.Println("✅ [MIGRATION] Selesai! Semua tabel berhasil disinkronisasi.")
}
