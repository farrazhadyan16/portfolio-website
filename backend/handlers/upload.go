package handlers

import (
	"fmt"
	"net/http"
	"path/filepath"
	"strings"
	"time"

	"portfolio-backend/config"
	"portfolio-backend/database"
	"portfolio-backend/models"

	"github.com/gin-gonic/gin"
)

var allowedExtensions = map[string]bool{
	".jpg":  true,
	".jpeg": true,
	".png":  true,
	".gif":  true,
	".webp": true,
	".svg":  true,
	".pdf":  true,
}

func UploadFile(c *gin.Context) {
	cfg := config.Load()

	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No file uploaded"})
		return
	}

	// Validate file size (max 10MB)
	if file.Size > 10*1024*1024 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File too large (max 10MB)"})
		return
	}

	// Validate extension
	ext := strings.ToLower(filepath.Ext(file.Filename))
	if !allowedExtensions[ext] {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid file type. Allowed: jpg, jpeg, png, gif, webp, svg, pdf"})
		return
	}

	// Generate unique filename
	filename := fmt.Sprintf("%d%s", time.Now().UnixNano(), ext)
	savePath := filepath.Join(cfg.UploadPath, filename)

	if err := c.SaveUploadedFile(file, savePath); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save file"})
		return
	}

	url := fmt.Sprintf("/uploads/%s", filename)
	c.JSON(http.StatusOK, gin.H{"url": url, "filename": filename})
}

func GetDashboard(c *gin.Context) {
	var projectCount, skillCount, experienceCount, messageCount, unreadCount int64
	database.DB.Model(&models.Project{}).Count(&projectCount)
	database.DB.Model(&models.Skill{}).Count(&skillCount)
	database.DB.Model(&models.Experience{}).Count(&experienceCount)
	database.DB.Model(&models.Message{}).Count(&messageCount)
	database.DB.Model(&models.Message{}).Where("read = ?", false).Count(&unreadCount)

	c.JSON(http.StatusOK, gin.H{
		"stats": gin.H{
			"projects":        projectCount,
			"skills":          skillCount,
			"experiences":     experienceCount,
			"messages":        messageCount,
			"unread_messages": unreadCount,
		},
	})
}
