package handlers

import (
	"net/http"

	"portfolio-backend/database"
	"portfolio-backend/models"

	"github.com/gin-gonic/gin"
)

func GetExperiences(c *gin.Context) {
	var experiences []models.Experience
	if dbFailed(c, database.DB.Order("sort_order ASC, created_at DESC").Find(&experiences).Error, "Failed to load experiences") {
		return
	}
	c.JSON(http.StatusOK, experiences)
}

func CreateExperience(c *gin.Context) {
	var experience models.Experience
	if err := c.ShouldBindJSON(&experience); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := database.DB.Create(&experience).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create experience"})
		return
	}

	c.JSON(http.StatusCreated, experience)
}

func UpdateExperience(c *gin.Context) {
	id, ok := paramID(c)
	if !ok {
		return
	}
	var experience models.Experience
	if err := database.DB.First(&experience, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Experience not found"})
		return
	}

	var input models.Experience
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	err := database.DB.Model(&experience).Updates(map[string]interface{}{
		"company":         input.Company,
		"role":            input.Role,
		"location":        input.Location,
		"employment_type": input.EmploymentType,
		"start_period":    input.StartPeriod,
		"end_period":      input.EndPeriod,
		"is_current":      input.IsCurrent,
		"description":     input.Description,
		"tech_stack":      input.TechStack,
		"sort_order":      input.SortOrder,
	}).Error
	if dbFailed(c, err, "Failed to update experience") {
		return
	}
	c.JSON(http.StatusOK, experience)
}

func DeleteExperience(c *gin.Context) {
	id, ok := paramID(c)
	if !ok {
		return
	}
	result := database.DB.Delete(&models.Experience{}, id)
	if dbFailed(c, result.Error, "Failed to delete experience") {
		return
	}
	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Experience not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Experience deleted"})
}
