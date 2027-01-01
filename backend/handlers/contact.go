package handlers

import (
	"net/http"

	"portfolio-backend/database"
	"portfolio-backend/models"

	"github.com/gin-gonic/gin"
)

func GetContact(c *gin.Context) {
	var contact models.Contact
	if err := database.DB.First(&contact).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Contact not found"})
		return
	}
	c.JSON(http.StatusOK, contact)
}

func UpdateContact(c *gin.Context) {
	var contact models.Contact
	if err := database.DB.First(&contact).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Contact not found"})
		return
	}

	var input models.Contact
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	err := database.DB.Model(&contact).Updates(map[string]interface{}{
		"email":        input.Email,
		"phone":        input.Phone,
		"location":     input.Location,
		"description":  input.Description,
		"github_url":   input.GithubURL,
		"linkedin_url": input.LinkedinURL,
		"twitter_url":  input.TwitterURL,
	}).Error
	if dbFailed(c, err, "Failed to update contact") {
		return
	}

	c.JSON(http.StatusOK, contact)
}
