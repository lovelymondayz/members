package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/lovelymondayz/members/backend/src/service"
)

type AuthHandler struct {
	authService *service.AuthService
}

func NewAuthHandler(authService *service.AuthService) *AuthHandler {
	return &AuthHandler{authService: authService}
}

type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
}

type AuthResponse struct {
	Token string      `json:"token"`
	User  interface{} `json:"user"`
}

// Login godoc
// @Summary Login with email and password
// @Tags auth
// @Param request body LoginRequest true "Login credentials"
// @Success 200 {object} AuthResponse
// @Router /auth/login [post]
func (h *AuthHandler) Login(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	user, token, err := h.authService.LoginWithPassword(req.Email, req.Password)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, AuthResponse{
		Token: token,
		User: map[string]interface{}{
			"id":    user.UserID,
			"name":  user.Name,
			"email": user.Email,
			"role":  roleName(user.RoleID),
		},
	})
}

func roleName(roleID uint) string {
	switch roleID {
	case 1:
		return "super_admin"
	case 2:
		return "admin"
	case 3:
		return "member"
	default:
		return "unknown"
	}
}

// Me godoc
// @Summary Get current user profile
// @Tags auth
// @Success 200 {object} models.User
// @Router /auth/me [get]
// @Security BearerAuth
func (h *AuthHandler) Me(c *gin.Context) {
	userID, _ := c.Get("user_id")
	role, _ := c.Get("role")
	storeID, _ := c.Get("store_id")

	c.JSON(http.StatusOK, gin.H{
		"user_id":  userID,
		"role":     role,
		"store_id": storeID,
	})
}

// Logout godoc
// @Summary Logout
// @Tags auth
// @Success 200 {object} map[string]string
// @Router /auth/logout [post]
func (h *AuthHandler) Logout(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "logged out"})
}
