package service

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/lovelymondayz/members/backend/src/config"
	"github.com/lovelymondayz/members/backend/src/models"
	"github.com/lovelymondayz/members/backend/src/repository"
	"golang.org/x/crypto/bcrypt"
)

type AuthService struct {
	userRepo  *repository.UserRepository
	storeRepo *repository.StoreRepository
	cfg       *config.Config
}

func NewAuthService(userRepo *repository.UserRepository, storeRepo *repository.StoreRepository, cfg *config.Config) *AuthService {
	return &AuthService{
		userRepo:  userRepo,
		storeRepo: storeRepo,
		cfg:       cfg,
	}
}

// ─── Password ──────────────────────────────────────────

func HashPassword(password string) (string, error) {
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	return string(hash), err
}

func CheckPassword(hashed, password string) bool {
	return bcrypt.CompareHashAndPassword([]byte(hashed), []byte(password)) == nil
}

// ─── JWT ───────────────────────────────────────────────

type JWTClaims struct {
	UserID  string  `json:"user_id"`
	Role    string  `json:"role"`
	Email   string  `json:"email"`
	StoreID *string `json:"store_id,omitempty"`
	jwt.RegisteredClaims
}

func (s *AuthService) GenerateToken(user *models.User) (string, error) {
	claims := JWTClaims{
		UserID: user.UserID.String(),
		Role:   s.getRoleName(user.RoleID),
		Email:  user.Email,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(24 * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	}

	// Attach store_id for admin users
	store, err := s.storeRepo.FindByAdminID(user.UserID.String())
	if err == nil && store != nil {
		storeID := store.StoreID.String()
		claims.StoreID = &storeID
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(s.cfg.JWTSecret))
}

func (s *AuthService) getRoleName(roleID uint) string {
	switch roleID {
	case 1:
		return models.RoleSuperAdmin
	case 2:
		return models.RoleAdmin
	default:
		return models.RoleMember
	}
}

// ─── Email/Password Auth ───────────────────────────────

func (s *AuthService) LoginWithPassword(email, password string) (*models.User, string, error) {
	user, err := s.userRepo.FindByEmail(email)
	if err != nil {
		return nil, "", fmt.Errorf("invalid credentials")
	}

	if !user.IsActive {
		return nil, "", fmt.Errorf("account deactivated")
	}

	if !CheckPassword(user.Password, password) {
		return nil, "", fmt.Errorf("invalid credentials")
	}

	token, err := s.GenerateToken(user)
	if err != nil {
		return nil, "", fmt.Errorf("failed to generate token")
	}

	return user, token, nil
}

// EnsureSuperAdmin creates the first super admin. It does nothing without both values,
// or when a super admin exists, so a later password change is never overwritten.
func EnsureSuperAdmin(users *repository.UserRepository, email, password string) error {
	if email == "" || password == "" {
		return nil
	}
	existing, err := users.FindByRole(1)
	if err != nil {
		return err
	}
	if len(existing) > 0 {
		return nil
	}
	hash, err := HashPassword(password)
	if err != nil {
		return err
	}
	return users.Create(&models.User{RoleID: 1, Email: email, Name: "Super Admin", Password: hash})
}

// ─── Admin Onboarding ──────────────────────────────────

func (s *AuthService) CreateAdminWithStore(name, email, password, storeName, address, phone, cardColorHex string) (*models.User, *models.Store, error) {
	// Create admin user
	adminRoleID := uint(2)

	// Use provided password or generate random one
	pw := password
	if pw == "" {
		pw = randomPassword()
	}
	hashedPass, _ := HashPassword(pw)

	admin := &models.User{
		RoleID:   adminRoleID,
		Email:    email,
		Name:     name,
		Password: hashedPass,
	}

	if err := s.userRepo.Create(admin); err != nil {
		return nil, nil, fmt.Errorf("failed to create admin: %w", err)
	}

	storeNameToUse := storeName
	if storeNameToUse == "" {
		storeNameToUse = name + "'s Store"
	}

	store := &models.Store{
		AdminID:      admin.UserID,
		Name:         storeNameToUse,
		Address:      address,
		Phone:        phone,
		CardColorHex: cardColorHex,
	}

	if store.CardColorHex == "" {
		store.CardColorHex = "#1E40AF"
	}

	if err := s.storeRepo.Create(store); err != nil {
		return nil, nil, fmt.Errorf("failed to create store: %w", err)
	}

	return admin, store, nil
}

// ─── Helpers ───────────────────────────────────────────

func randomPassword() string {
	b := make([]byte, 12)
	rand.Read(b)
	return hex.EncodeToString(b)
}
