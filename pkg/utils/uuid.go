package utils

import "github.com/google/uuid"

// NewUUID menghasilkan UUID v4 baru dalam format string.
func NewUUID() string {
	return uuid.New().String()
}
