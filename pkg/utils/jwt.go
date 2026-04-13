package utils

import (
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// JWTClaims berisi data yang di-embed dalam JWT token.
type JWTClaims struct {
	UserID string `json:"user_id"`
	RoleID string `json:"role_id"`
	jwt.RegisteredClaims
}

// GenerateToken membuat access token JWT baru.
func GenerateToken(userID, roleID, secret string, expiry time.Duration) (string, error) {
	claims := JWTClaims{
		UserID: userID,
		RoleID: roleID,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(expiry)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(secret))
}

// GenerateRefreshToken membuat refresh token JWT.
func GenerateRefreshToken(userID, roleID, secret string, expiry time.Duration) (string, error) {
	return GenerateToken(userID, roleID, secret, expiry)
}

// ValidateToken memvalidasi dan mem-parse JWT token.
func ValidateToken(tokenString, secret string) (*JWTClaims, error) {
	token, err := jwt.ParseWithClaims(tokenString, &JWTClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(secret), nil
	})
	if err != nil {
		return nil, err
	}

	claims, ok := token.Claims.(*JWTClaims)
	if !ok || !token.Valid {
		return nil, jwt.ErrTokenInvalidClaims
	}

	return claims, nil
}
