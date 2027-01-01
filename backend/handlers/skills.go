package handlers

import (
	"net/http"

	"portfolio-backend/database"
	"portfolio-backend/models"

	"github.com/gin-gonic/gin"
)

func GetSkills(c *gin.Context) {
	var skills []models.Skill
	if dbFailed(c, database.DB.Order("category ASC, sort_order ASC").Find(&skills).Error, "Failed to load skills") {
		return
	}
	c.JSON(http.StatusOK, skills)
}

func CreateSkill(c *gin.Context) {
	var skill models.Skill
	if err := c.ShouldBindJSON(&skill); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := database.DB.Create(&skill).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create skill"})
		return
	}

	c.JSON(http.StatusCreated, skill)
}

func UpdateSkill(c *gin.Context) {
	id, ok := paramID(c)
	if !ok {
		return
	}
	var skill models.Skill
	if err := database.DB.First(&skill, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Skill not found"})
		return
	}

	var input models.Skill
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	err := database.DB.Model(&skill).Select(
		"Name", "Category", "Icon", "BrandColor", "IsPrimary", "Description",
		"Proficiency", "SortOrder",
	).Updates(input).Error
	if dbFailed(c, err, "Failed to update skill") {
		return
	}
	c.JSON(http.StatusOK, skill)
}

func DeleteSkill(c *gin.Context) {
	id, ok := paramID(c)
	if !ok {
		return
	}
	result := database.DB.Delete(&models.Skill{}, id)
	if dbFailed(c, result.Error, "Failed to delete skill") {
		return
	}
	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Skill not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Skill deleted"})
}
