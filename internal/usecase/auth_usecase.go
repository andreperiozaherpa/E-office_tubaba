package usecase

import (
	"context"
	"errors"
	"time"

	"github.com/andre/e-office-backend/internal/entity"
	"github.com/andre/e-office-backend/pkg/config"
	"github.com/andre/e-office-backend/pkg/utils"
)

type authUsecase struct {
	userRepo UserRepository
	roleRepo RoleRepository
	cfg      *config.Config
}

// NewAuthUsecase menciptakan instance baru dari AuthUsecase.
func NewAuthUsecase(u UserRepository, r RoleRepository, cfg *config.Config) AuthUsecase {
	return &authUsecase{
		userRepo: u,
		roleRepo: r,
		cfg:      cfg,
	}
}

func (u *authUsecase) Login(ctx context.Context, req *entity.LoginRequest) (*entity.LoginResponse, error) {
	// 1. Cari user berdasarkan identitas (username/email/nip)
	user, err := u.userRepo.FindByIdentifier(ctx, req.Username)
	if err != nil {
		return nil, errors.New("identitas atau password salah")
	}

	// 2. Cek status user
	if user.Status != "active" {
		return nil, errors.New("akun Anda dinonaktifkan")
	}

	// 3. Verifikasi password
	if !utils.CheckPassword(req.Password, user.PasswordHash) {
		return nil, errors.New("username atau password salah")
	}

	// 4. Generate Access Token
	accessToken, err := utils.GenerateToken(
		user.ID,
		user.RoleID,
		u.cfg.JWT.Secret,
		u.cfg.JWT.Expiry,
	)
	if err != nil {
		return nil, err
	}

	// 5. Generate Refresh Token
	refreshToken, err := utils.GenerateRefreshToken(
		user.ID,
		user.RoleID,
		u.cfg.JWT.Secret,
		u.cfg.JWT.RefreshExpiry,
	)
	if err != nil {
		return nil, err
	}

	// 6. Hitung waktu kadaluwarsa dalam Unix timestamp
	expiresAt := time.Now().Add(u.cfg.JWT.Expiry).Unix()
	refreshExpiresAt := time.Now().Add(u.cfg.JWT.RefreshExpiry).Unix()

	return &entity.LoginResponse{
		AccessToken:      accessToken,
		RefreshToken:     refreshToken,
		ExpiresAt:        expiresAt,
		RefreshExpiresAt: refreshExpiresAt,
		User: &entity.UserResponse{
			ID:           user.ID,
			Username:     user.Username,
			Name:         user.Name,
			NIP:          user.NIP,
			Email:        user.Email,
			RoleID:       user.RoleID,
			JabatanID:    user.JabatanID,
			PangkatID:    user.PangkatID,
			OpdID:        user.OpdID,
			ProfileImg:   user.ProfileImg,
			SignatureImg: user.SignatureImg,
			URLProfileImg: user.URLProfileImg,
			URLSignature:  user.URLSignature,
			Status:       user.Status,
			Role:         user.Role,
			Position:     user.Position,
			Rank:         user.Rank,
			OPD:          user.OPD,
		},
	}, nil
}

func (u *authUsecase) RefreshToken(ctx context.Context, refreshToken string) (string, error) {
	// 1. Validasi token
	claims, err := utils.ValidateToken(refreshToken, u.cfg.JWT.Secret)
	if err != nil {
		return "", errors.New("invalid refresh token")
	}

	// 2. Generate access token baru
	return utils.GenerateToken(
		claims.UserID,
		claims.RoleID,
		u.cfg.JWT.Secret,
		u.cfg.JWT.Expiry,
	)
}

func (u *authUsecase) GetCurrentUser(ctx context.Context, userID string) (*entity.User, error) {
	return u.userRepo.FindByID(ctx, userID)
}
