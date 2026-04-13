package entity

// LoginRequest adalah payload untuk login.
type LoginRequest struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

// LoginResponse adalah response setelah login berhasil.
type LoginResponse struct {
	AccessToken      string        `json:"access_token"`
	RefreshToken     string        `json:"refresh_token"`
	ExpiresAt        int64         `json:"expires_at"`
	RefreshExpiresAt int64         `json:"refresh_expires_at"`
	User             *UserResponse `json:"user"`
}
