package config

import (
	"log"
	"time"

	"github.com/spf13/viper"
)

// Config menyimpan seluruh konfigurasi aplikasi.
type Config struct {
	App      AppConfig
	Database DatabaseConfig
	JWT      JWTConfig
	Upload   UploadConfig
}

type AppConfig struct {
	Port string
	Env  string
}

type DatabaseConfig struct {
	Host     string
	Port     string
	User     string
	Password string
	Name     string
}

type JWTConfig struct {
	Secret         string
	Expiry         time.Duration
	RefreshExpiry  time.Duration
}

type UploadConfig struct {
	Dir     string
	MaxSize int64
}

// DSN menghasilkan Data Source Name untuk koneksi MySQL via GORM.
func (d *DatabaseConfig) DSN() string {
	return d.User + ":" + d.Password + "@tcp(" + d.Host + ":" + d.Port + ")/" + d.Name + "?charset=utf8mb4&parseTime=True&loc=Local"
}

// LoadConfig membaca konfigurasi dari file .env dan environment variables.
func LoadConfig() *Config {
	viper.SetConfigFile(".env")
	viper.AutomaticEnv()

	if err := viper.ReadInConfig(); err != nil {
		log.Printf("[CONFIG] Peringatan: file .env tidak ditemukan, menggunakan environment variables: %v", err)
	}

	// Default values
	viper.SetDefault("APP_PORT", "8080")
	viper.SetDefault("APP_ENV", "development")
	viper.SetDefault("DB_HOST", "127.0.0.1")
	viper.SetDefault("DB_PORT", "3306")
	viper.SetDefault("DB_USER", "root")
	viper.SetDefault("DB_PASSWORD", "")
	viper.SetDefault("DB_NAME", "e_office")
	viper.SetDefault("JWT_SECRET", "default-secret-change-me")
	viper.SetDefault("JWT_EXPIRY", "24h")
	viper.SetDefault("JWT_REFRESH_EXPIRY", "168h")
	viper.SetDefault("UPLOAD_DIR", "./uploads")
	viper.SetDefault("MAX_UPLOAD_SIZE", 10485760) // 10MB

	// Helper function untuk memproses durasi dengan fallback
	parseDuration := func(key string, fallback time.Duration) time.Duration {
		val := viper.GetString(key)
		d, err := time.ParseDuration(val)
		if err != nil {
			log.Printf("[CONFIG] Peringatan: %s tidak valid (%s), menggunakan default: %v", key, val, fallback)
			return fallback
		}
		return d
	}

	jwtExpiry := parseDuration("JWT_EXPIRY", 24*time.Hour)
	jwtRefreshExpiry := parseDuration("JWT_REFRESH_EXPIRY", 168*time.Hour)

	log.Printf("[CONFIG] JWT Config: Secret (hidden), Expiry: %v, Refresh: %v", jwtExpiry, jwtRefreshExpiry)

	return &Config{
		App: AppConfig{
			Port: viper.GetString("APP_PORT"),
			Env:  viper.GetString("APP_ENV"),
		},
		Database: DatabaseConfig{
			Host:     viper.GetString("DB_HOST"),
			Port:     viper.GetString("DB_PORT"),
			User:     viper.GetString("DB_USER"),
			Password: viper.GetString("DB_PASSWORD"),
			Name:     viper.GetString("DB_NAME"),
		},
		JWT: JWTConfig{
			Secret:        viper.GetString("JWT_SECRET"),
			Expiry:        jwtExpiry,
			RefreshExpiry:  jwtRefreshExpiry,
		},
		Upload: UploadConfig{
			Dir:     viper.GetString("UPLOAD_DIR"),
			MaxSize: viper.GetInt64("MAX_UPLOAD_SIZE"),
		},
	}
}
