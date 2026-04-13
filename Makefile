# E-Office Backend — Makefile
# Shortcut commands untuk development

# Variabel
GO = /usr/local/go/bin/go
APP_NAME = e-office-backend
CMD_PATH = ./cmd/app

# ==========================================
# DEVELOPMENT
# ==========================================

## run: Jalankan server development
run:
	$(GO) run $(CMD_PATH)/main.go

## build: Compile binary
build:
	$(GO) build -o bin/$(APP_NAME) $(CMD_PATH)/main.go

## clean: Hapus binary
clean:
	rm -rf bin/

## tidy: Rapikan dependencies
tidy:
	$(GO) mod tidy

## test: Jalankan semua unit test
test:
	$(GO) test ./... -v

## seed: Isi data awal (roles, admin, master data)
seed:
	$(GO) run cmd/seed/main.go

# ==========================================
# DATABASE
# ==========================================

## db-create: Buat database e_office di MySQL
db-create:
	/usr/local/mysql/bin/mysql -u root -pkominfotubaba2023 -e "CREATE DATABASE IF NOT EXISTS e_office CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
	@echo "✅ Database e_office berhasil dibuat"

## db-drop: Hapus database e_office
db-drop:
	/usr/local/mysql/bin/mysql -u root -pkominfotubaba2023 -e "DROP DATABASE IF EXISTS e_office;"
	@echo "⚠️  Database e_office berhasil dihapus"

## db-reset: Drop + Create + Seed + Run
db-reset: db-drop db-create seed run

# ==========================================
# HELP
# ==========================================

## help: Tampilkan daftar perintah
help:
	@echo "Perintah tersedia:"
	@echo "  make run        - Jalankan server"
	@echo "  make build      - Compile binary"
	@echo "  make tidy       - Rapikan dependencies"
	@echo "  make test       - Jalankan unit test"
	@echo "  make db-create  - Buat database MySQL"
	@echo "  make db-drop    - Hapus database MySQL"
	@echo "  make db-reset   - Reset database"

.PHONY: run build clean tidy test db-create db-drop db-reset help
