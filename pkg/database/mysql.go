package database

import (
	"fmt"
	"log"
	"time"

	"github.com/andre/e-office-backend/pkg/config"
	"gorm.io/driver/mysql"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

// NewMySQLConnection membuat koneksi baru ke MySQL menggunakan GORM.
func NewMySQLConnection(cfg *config.DatabaseConfig) *gorm.DB {
	dsn := cfg.DSN()

	// Konfigurasi GORM logger sesuai environment
	gormLogger := logger.Default.LogMode(logger.Info)

	db, err := gorm.Open(mysql.Open(dsn), &gorm.Config{
		Logger: gormLogger,
	})
	if err != nil {
		log.Fatalf("[DATABASE] Gagal terhubung ke MySQL: %v", err)
	}

	// Konfigurasi connection pool untuk performa optimal
	sqlDB, err := db.DB()
	if err != nil {
		log.Fatalf("[DATABASE] Gagal mendapatkan instance sql.DB: %v", err)
	}

	sqlDB.SetMaxIdleConns(10)
	sqlDB.SetMaxOpenConns(100)
	sqlDB.SetConnMaxLifetime(time.Hour)

	// Verifikasi koneksi
	if err := sqlDB.Ping(); err != nil {
		log.Fatalf("[DATABASE] Gagal ping ke MySQL: %v", err)
	}

	fmt.Println("✅ [DATABASE] Terhubung ke MySQL:", cfg.Host+":"+cfg.Port+"/"+cfg.Name)
	return db
}
