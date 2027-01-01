package handlers

import (
	"net/http"
	"strconv"

	"portfolio-backend/database"
	"portfolio-backend/models"

	"github.com/gin-gonic/gin"
)

// Public: visitors submit a message
func CreateMessage(c *gin.Context) {
	var input struct {
		Name    string `json:"name" binding:"required,max=100"`
		Email   string `json:"email" binding:"required,email,max=254"`
		Message string `json:"message" binding:"required,max=5000"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Please fill in your name, a valid email and a message (at most 5000 characters)."})
		return
	}

	msg := models.Message{
		Name:    input.Name,
		Email:   input.Email,
		Message: input.Message,
	}

	if err := database.DB.Create(&msg).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save message"})
		return
	}
	go notifyNewMessage(msg)

	c.JSON(http.StatusCreated, gin.H{"message": "Message sent successfully"})
}

// Admin: list all messages (newest first)
func GetMessages(c *gin.Context) {
	var messages []models.Message
	if dbFailed(c, database.DB.Order("created_at DESC").Find(&messages).Error, "Failed to load messages") {
		return
	}
	c.JSON(http.StatusOK, messages)
}

// Admin: get single message + mark as read
func GetMessage(c *gin.Context) {
	id, ok := paramID(c)
	if !ok {
		return
	}
	var msg models.Message
	if err := database.DB.First(&msg, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Message not found"})
		return
	}

	// Auto-mark as read
	if !msg.Read {
		if dbFailed(c, database.DB.Model(&msg).Update("read", true).Error, "Failed to mark message as read") {
			return
		}
		msg.Read = true
	}

	c.JSON(http.StatusOK, msg)
}

// Admin: toggle read status
func ToggleMessageRead(c *gin.Context) {
	id, ok := paramID(c)
	if !ok {
		return
	}
	var msg models.Message
	if err := database.DB.First(&msg, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Message not found"})
		return
	}

	// Keep the new value: Update also writes it back into msg.
	read := !msg.Read
	if dbFailed(c, database.DB.Model(&msg).Update("read", read).Error, "Failed to update message") {
		return
	}
	c.JSON(http.StatusOK, gin.H{"read": read})
}

// Admin: delete a message
func DeleteMessage(c *gin.Context) {
	id, ok := paramID(c)
	if !ok {
		return
	}
	result := database.DB.Delete(&models.Message{}, id)
	if dbFailed(c, result.Error, "Failed to delete message") {
		return
	}
	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Message not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Message deleted"})
}

// Admin: get unread count (for dashboard/badge)
func GetUnreadCount(c *gin.Context) {
	var count int64
	err := database.DB.Model(&models.Message{}).Where("read = ?", false).Count(&count).Error
	if dbFailed(c, err, "Failed to count messages") {
		return
	}
	c.JSON(http.StatusOK, gin.H{"unread_count": count})
}

// Admin: batch delete messages
func BatchDeleteMessages(c *gin.Context) {
	var input struct {
		IDs []uint `json:"ids" binding:"required"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	result := database.DB.Delete(&models.Message{}, input.IDs)
	if dbFailed(c, result.Error, "Failed to delete messages") {
		return
	}

	deleted := strconv.FormatInt(result.RowsAffected, 10)
	c.JSON(http.StatusOK, gin.H{"message": deleted + " messages deleted"})
}
