package handlers

import (
	"net/http"

	"portfolio-backend/database"
	"portfolio-backend/models"

	"github.com/gin-gonic/gin"
)

func GetBio(c *gin.Context) {
	var bio models.Bio
	if err := database.DB.First(&bio).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Bio not found"})
		return
	}
	c.JSON(http.StatusOK, bio)
}

func UpdateBio(c *gin.Context) {
	var bio models.Bio
	if err := database.DB.First(&bio).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Bio not found"})
		return
	}

	var input models.Bio
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	err := database.DB.Model(&bio).Updates(map[string]interface{}{
		"full_name":              input.FullName,
		"tagline":                input.Tagline,
		"hero_description":       input.HeroDescription,
		"skills_description":     input.SkillsDescription,
		"projects_description":   input.ProjectsDescription,
		"experience_description": input.ExperienceDescription,
		"open_to_work":           input.OpenToWork,
		"projects_built":         input.ProjectsBuilt,
		"years_exp":              input.YearsExp,
		"tech_count":             input.TechCount,
		"about":                  input.About,
		"about_features":         input.AboutFeatures,
		"avatar_url":             input.AvatarURL,
		"resume_url":             input.ResumeURL,
	}).Error
	if dbFailed(c, err, "Failed to update bio") {
		return
	}

	c.JSON(http.StatusOK, bio)
}
