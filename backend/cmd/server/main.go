package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/lovelymondayz/members/backend/src/config"
	"github.com/lovelymondayz/members/backend/src/handler"
	"github.com/lovelymondayz/members/backend/src/middleware"
	"github.com/lovelymondayz/members/backend/src/models"
	"github.com/lovelymondayz/members/backend/src/repository"
	"github.com/lovelymondayz/members/backend/src/service"
)

func main() {
	cfg := config.Load()
	config.Connect(cfg)

	defer config.DB.Close()
	config.Migrate()

	middleware.SetJWTSecret(cfg.JWTSecret)

	users := repository.NewUserRepository()
	seedRoles(users)
	if err := service.EnsureSuperAdmin(users, os.Getenv("SUPER_ADMIN_EMAIL"), os.Getenv("SUPER_ADMIN_PASSWORD")); err != nil {
		log.Printf("Super admin setup failed: %v", err)
	}

	addr := ":" + cfg.Port
	log.Printf("Server starting on %s", addr)
	runServer(&http.Server{Addr: addr, Handler: newRouter(cfg)})
}

// trustedProxies are the private networks nginx and the tunnel connect from. Only their
// X-Forwarded-For entries count, so a client cannot choose its own address and dodge the rate limits.
var trustedProxies = []string{"127.0.0.0/8", "::1/128", "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"}

func newRouter(cfg *config.Config) *gin.Engine {
	userRepo := repository.NewUserRepository()
	storeRepo := repository.NewStoreRepository()
	memberRepo := repository.NewMemberRepository()
	invoiceRepo := repository.NewInvoiceRepository()
	paymentRepo := repository.NewPaymentRepository()

	authSvc := service.NewAuthService(userRepo, storeRepo, cfg)

	authHandler := handler.NewAuthHandler(authSvc)
	adminHandler := handler.NewAdminHandler(authSvc, userRepo, storeRepo)
	storeHandler := handler.NewStoreHandler(storeRepo)
	memberHandler := handler.NewMemberHandler(memberRepo)
	invoiceHandler := handler.NewInvoiceHandler(invoiceRepo, paymentRepo, memberRepo)

	router := gin.Default()
	if err := router.SetTrustedProxies(trustedProxies); err != nil {
		log.Fatalf("trusted proxies: %v", err)
	}
	router.Use(middleware.RateLimit(100, 1000))

	allowedOrigins := map[string]bool{
		"https://members.arjism.com": true,
		"http://localhost:3003":      true,
		"http://localhost:5173":      true,
	}
	router.Use(func(c *gin.Context) {
		origin := c.Request.Header.Get("Origin")
		if allowedOrigins[origin] {
			c.Header("Access-Control-Allow-Origin", origin)
			c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
			c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization")
			c.Header("Access-Control-Allow-Credentials", "true")
		}
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	router.GET("/health", handler.HealthCheck)

	public := router.Group("/api/v1/auth")
	public.Use(middleware.AuthRateLimit(5))
	public.POST("/login", authHandler.Login)

	protected := router.Group("/api/v1")
	protected.Use(middleware.AuthRequired())
	protected.GET("/auth/me", authHandler.Me)
	protected.POST("/auth/logout", authHandler.Logout)

	members := protected.Group("/members")
	members.Use(middleware.RoleRequired("admin", "super_admin"), middleware.StoreScope())
	members.GET("", memberHandler.GetMembers)
	members.POST("", memberHandler.CreateMember)
	members.GET("/:id", memberHandler.GetMember)
	members.PUT("/:id", memberHandler.UpdateMember)
	members.DELETE("/:id", memberHandler.DeleteMember)
	members.GET("/:id/card", memberHandler.GetMemberCard)

	invoices := protected.Group("/invoices")
	invoices.Use(middleware.RoleRequired("admin", "super_admin"), middleware.StoreScope())
	invoices.GET("", invoiceHandler.GetInvoices)
	invoices.POST("", invoiceHandler.CreateInvoice)
	invoices.GET("/:id", invoiceHandler.GetInvoice)
	invoices.PUT("/:id", invoiceHandler.UpdateInvoice)
	invoices.DELETE("/:id", invoiceHandler.DeleteInvoice)
	invoices.POST("/:id/pay", invoiceHandler.RecordPayment)
	invoices.GET("/member", invoiceHandler.GetMemberInvoices)

	stores := protected.Group("/stores")
	stores.Use(middleware.RoleRequired("super_admin"))
	stores.GET("", storeHandler.GetStores)
	stores.POST("", storeHandler.CreateStore)
	stores.PUT("/:id", storeHandler.UpdateStore)
	stores.DELETE("/:id", storeHandler.DeleteStore)

	admin := protected.Group("/admin")
	admin.Use(middleware.RoleRequired("super_admin"))
	admin.GET("/admins", adminHandler.GetAdmins)
	admin.POST("/admins", adminHandler.CreateAdmin)
	admin.PUT("/admins/:id", adminHandler.UpdateAdmin)
	admin.DELETE("/admins/:id", adminHandler.DeleteAdmin)
	admin.GET("/dashboard", adminHandler.DashboardStats)

	return router
}

func seedRoles(users *repository.UserRepository) {
	roles := []models.Role{
		{RoleID: 1, Name: "super_admin"},
		{RoleID: 2, Name: "admin"},
		{RoleID: 3, Name: "member"},
	}
	for _, role := range roles {
		if err := users.EnsureRole(role); err != nil {
			log.Printf("Seed: role %s failed: %v", role.Name, err)
		}
	}
}

// runServer serves until SIGINT/SIGTERM, then shuts down with a 10s timeout.
func runServer(srv *http.Server) {
	go func() {
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("server: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("shutting down server...")

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Printf("server shutdown: %v", err)
	}
}
