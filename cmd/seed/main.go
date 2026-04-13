package main

import (
	"fmt"
	"log"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/pkg/config"
	"github.com/andre/e-office-backend/pkg/database"
	"github.com/andre/e-office-backend/pkg/utils"
	"gorm.io/gorm"
)

func main() {
	cfg := config.LoadConfig()
	db := database.NewMySQLConnection(&cfg.Database)

	fmt.Println("🌱 [SEEDER] Sedang memulai pengisian data awal...")

	// 1. Seed Roles
	roles := []entity.Role{
		{
			ID:          "634e8e0e-dd86-48e0-8480-5cbae07942f9",
			Name:        "Super Admin",
			Code:        "super_admin",
			Description: "Akses penuh ke seluruh sistem",
			Permissions: utils.JSONArray{
				"dash.view",
				"user.view", "user.create", "user.edit", "user.delete",
				"role.view", "role.edit",
				"rank.view", "position.view", "career.view",
				"opd.view", "opd.create", "opd.edit", "opd.delete",
				"mail.category.manage", "mail.template.manage",
				"mail.draft.view", "mail.draft.create", "mail.draft.submit", "mail.draft.review",
				"mail.incoming.view", "mail.incoming.create", "mail.incoming.disposition",
				"mail.outgoing.view",
				"upload.create",
			},
		},
		{
			ID:          "3006339d-c1a5-4f05-9d8b-bebdf7cf35eb",
			Name:        "Operator",
			Code:        "operator",
			Description: "Pengelola administrasi surat",
			Permissions: utils.JSONArray{
				"mail.incoming.view", "mail.incoming.create",
				"mail.outgoing.view", "mail.outgoing.create",
			},
		},
	}

	for _, r := range roles {
		var existing entity.Role
		if err := db.Where("code = ?", r.Code).First(&existing).Error; err == gorm.ErrRecordNotFound {
			if err := db.Create(&r).Error; err != nil {
				log.Printf("⚠️ [SEEDER] Gagal create role %s: %v", r.Code, err)
			}
		} else {
			// Update permissions and other fields except ID
			db.Model(&existing).Omit("id").Updates(r)
		}
	}
	fmt.Println("✅ [SEEDER] Roles seeded")

	// 2. Seed Pangkat/Rank
	ranks := []entity.Rank{
		{ID: "rank-1", Name: "Penata Muda", Golongan: "III", Ruang: "a"},
		{ID: "rank-2", Name: "Penata", Golongan: "III", Ruang: "c"},
		{ID: "rank-3", Name: "Pembina Utama", Golongan: "IV", Ruang: "e"},
	}
	for _, rank := range ranks {
		var existing entity.Rank
		if err := db.Where("name = ?", rank.Name).First(&existing).Error; err == gorm.ErrRecordNotFound {
			db.Create(&rank)
		}
	}

	// 3. Seed Jabatan/Position
	positions := []entity.Position{
		{ID: "pos-1", Name: "Admin Sistem", Type: "fungsional", Level: "Ahli Pertama"},
		{ID: "pos-2", Name: "Kepala Dinas", Type: "struktural", Level: "Eselon II.b"},
		{ID: "pos-3", Name: "Sekretaris Daerah", Type: "struktural", Level: "Eselon II.a"},
		{ID: "pos-4", Name: "Bupati", Type: "struktural", Level: "Kepala Daerah"},
	}
	for _, p := range positions {
		var existing entity.Position
		if err := db.Where("name = ?", p.Name).First(&existing).Error; err == gorm.ErrRecordNotFound {
			db.Create(&p)
		}
	}

	// 4. Seed OPD
	opd := entity.OPD{
		ID:   "opd-1",
		Nama: "Dinas Komunikasi dan Informatika",
		Kode: "DISKOMINFO",
	}
	var existingOPD entity.OPD
	if err := db.Where("kode = ?", opd.Kode).First(&existingOPD).Error; err == gorm.ErrRecordNotFound {
		db.Create(&opd)
	}

	// 5. Seed Users
	passwordHash, _ := utils.HashPassword("kominfotubaba2023")
	users := []entity.User{
		{
			ID:           "1d594dd1-a3f9-42e6-b620-9c50640fdee9",
			Username:     "admin",
			Name:         "Super Admin E-Office",
			NIP:          "199001012023011001",
			Email:        "admin@tubaba.go.id",
			PasswordHash: passwordHash,
			RoleID:       "634e8e0e-dd86-48e0-8480-5cbae07942f9",
			Status:       "active",
		},
		{
			ID:           "user-andre",
			Username:     "andre",
			Name:         "Andre (Kepala OPD)",
			NIP:          "111222333",
			Email:        "andre@tubaba.go.id",
			PasswordHash: passwordHash,
			RoleID:       "634e8e0e-dd86-48e0-8480-5cbae07942f9",
			Status:       "active",
		},
		{
			ID:           "user-arif",
			Username:     "arif",
			Name:         "Arif (Sekda)",
			NIP:          "444555666",
			Email:        "arif@tubaba.go.id",
			PasswordHash: passwordHash,
			RoleID:       "634e8e0e-dd86-48e0-8480-5cbae07942f9",
			Status:       "active",
		},
		{
			ID:           "user-erwin",
			Username:     "erwin",
			Name:         "Erwin (Bupati)",
			NIP:          "777888999",
			Email:        "erwin@tubaba.go.id",
			PasswordHash: passwordHash,
			RoleID:       "634e8e0e-dd86-48e0-8480-5cbae07942f9",
			Status:       "active",
		},
	}

	for _, u := range users {
		var existing entity.User
		if err := db.Where("username = ?", u.Username).First(&existing).Error; err == gorm.ErrRecordNotFound {
			db.Create(&u)
		}
	}
	fmt.Println("✅ [SEEDER] Users seeded (Password: kominfotubaba2023)")

	// 6. Seed Mail Category
	mailCat := entity.MailCategory{
		ID:   "cat-1",
		Nama: "Surat Undangan",
		Kode: "UND",
	}
	db.FirstOrCreate(&entity.MailCategory{}, entity.MailCategory{Kode: mailCat.Kode})

	// 7. Seed Workflow Template
	template := entity.WorkflowTemplate{
		ID:   "558343a6-68ac-481e-aeed-5ab6dec0c380",
		Name: "Alur Bupati",
	}
	if err := db.Where("name = ?", template.Name).First(&entity.WorkflowTemplate{}).Error; err == gorm.ErrRecordNotFound {
		db.Create(&template)
		// Levels: Kepala OPD (Paraf) -> Sekda (Paraf) -> Bupati (TTE)
		levels := []entity.ApprovalLevel{
			{ID: "lvl-1", TemplateID: template.ID, Urutan: 1, RoleName: "Kepala OPD", UserCode: "OPD_HEAD", Type: "paraf"},
			{ID: "lvl-2", TemplateID: template.ID, Urutan: 2, RoleName: "Sekda", UserCode: "SEKDA", Type: "paraf"},
			{ID: "lvl-3", TemplateID: template.ID, Urutan: 3, RoleName: "Bupati", UserCode: "BUPATI", Type: "tte", IsFinal: true},
		}
		for _, l := range levels {
			db.Create(&l)
		}
		fmt.Println("✅ [SEEDER] Workflow Template 'Bupati' created")
	}

	fmt.Println("🎉 [SEEDER] Selesai mengisi data awal!")
}
