package main

import (
	"log"
	"os"
	"time"

	"portfolio-backend/config"
	"portfolio-backend/database"
	"portfolio-backend/handlers"
	"portfolio-backend/middleware"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	cfg := config.Load()
	if err := cfg.CheckSecrets(); err != nil {
		// In production (GIN_MODE=release) refuse to run with a missing or
		// default secret; elsewhere only warn so local development still works.
		if os.Getenv("GIN_MODE") == gin.ReleaseMode {
			log.Fatal("Refusing to start: ", err)
		}
		log.Println("WARNING:", err)
	}

	// Ensure upload directory exists
	if err := os.MkdirAll(cfg.UploadPath, os.ModePerm); err != nil {
		log.Fatal("Failed to create upload directory:", err)
	}

	// Initialize database
	database.Init()

	// Setup Gin
	r := gin.Default()
	// Public requests come through Cloudflare, which sets CF-Connecting-IP to
	// the real client address. X-Forwarded-For is never trusted: a client can
	// write anything there and would dodge the rate limits with it.
	r.TrustedPlatform = gin.PlatformCloudflare
	if err := r.SetTrustedProxies(nil); err != nil {
		log.Fatal("Failed to set trusted proxies:", err)
	}

	// CORS
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{cfg.AllowOrigins},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	// Serve uploaded files
	r.Static("/uploads", cfg.UploadPath)

	// Public routes
	api := r.Group("/api")
	{
		api.GET("/bio", handlers.GetBio)
		api.GET("/projects", handlers.GetProjects)
		api.GET("/projects/:id", handlers.GetProject)
		api.GET("/experiences", handlers.GetExperiences)
		api.GET("/skills", handlers.GetSkills)
		api.GET("/contact", handlers.GetContact)
		api.POST("/messages",
			middleware.RateLimit(3, time.Minute, "Too many messages. Please try again in a minute."),
			handlers.CreateMessage)

		// Auth
		api.POST("/auth/login",
			middleware.RateLimit(5, time.Minute, "Too many login attempts. Please try again in a minute."),
			handlers.Login)
	}

	// Admin routes (JWT protected)
	admin := api.Group("/admin")
	admin.Use(middleware.AuthRequired())
	{
		admin.GET("/dashboard", handlers.GetDashboard)
		admin.PUT("/bio", handlers.UpdateBio)
		admin.POST("/projects", handlers.CreateProject)
		admin.PUT("/projects/:id", handlers.UpdateProject)
		admin.DELETE("/projects/:id", handlers.DeleteProject)
		admin.POST("/experiences", handlers.CreateExperience)
		admin.PUT("/experiences/:id", handlers.UpdateExperience)
		admin.DELETE("/experiences/:id", handlers.DeleteExperience)
		admin.POST("/skills", handlers.CreateSkill)
		admin.PUT("/skills/:id", handlers.UpdateSkill)
		admin.DELETE("/skills/:id", handlers.DeleteSkill)
		admin.PUT("/contact", handlers.UpdateContact)
		admin.POST("/upload", handlers.UploadFile)
		admin.GET("/messages", handlers.GetMessages)
		admin.GET("/messages/unread-count", handlers.GetUnreadCount)
		admin.GET("/messages/:id", handlers.GetMessage)
		admin.PUT("/messages/:id/toggle-read", handlers.ToggleMessageRead)
		admin.DELETE("/messages/:id", handlers.DeleteMessage)
		admin.POST("/messages/batch-delete", handlers.BatchDeleteMessages)
	}

	log.Printf("Server starting on port %s", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}
