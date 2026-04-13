package utils

import (
	"database/sql/driver"
	"encoding/json"
	"errors"
)

// =============================
// CUSTOM TYPES
// =============================

// JSONArray adalah tipe custom untuk menyimpan array string ke kolom JSON MySQL.
// GORM tidak mendukung []string langsung untuk MySQL JSON, jadi kita perlu
// implementasi Scanner/Valuer secara manual.
type JSONArray []string

// Scan mengimplementasikan interface sql.Scanner untuk membaca dari database.
func (j *JSONArray) Scan(value interface{}) error {
	if value == nil {
		*j = JSONArray{}
		return nil
	}

	bytes, ok := value.([]byte)
	if !ok {
		return errors.New("JSONArray: tipe data tidak didukung")
	}

	return json.Unmarshal(bytes, j)
}

// Value mengimplementasikan interface driver.Valuer untuk menulis ke database.
func (j JSONArray) Value() (driver.Value, error) {
	if j == nil {
		return "[]", nil
	}
	bytes, err := json.Marshal(j)
	return string(bytes), err
}

// =============================
// PAGINATION & COMMON
// =============================

// PaginationQuery berisi parameter pagination dari request.
type PaginationQuery struct {
	Page    int `form:"page" binding:"min=1"`
	PerPage int `form:"per_page" binding:"min=1,max=100"`
}

// GetOffset menghitung offset untuk query SQL.
func (p *PaginationQuery) GetOffset() int {
	if p.Page <= 0 {
		p.Page = 1
	}
	if p.PerPage <= 0 {
		p.PerPage = 10
	}
	return (p.Page - 1) * p.PerPage
}

// GetLimit mengembalikan limit (per_page) dengan default.
func (p *PaginationQuery) GetLimit() int {
	if p.PerPage <= 0 {
		return 10
	}
	return p.PerPage
}
