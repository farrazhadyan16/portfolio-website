package handlers

import (
	"net/http"

	"portfolio-backend/database"
	"portfolio-backend/models"

	"github.com/gin-gonic/gin"
)

func GetProjects(c *gin.Context) {
	var projects []models.Project
	if dbFailed(c, database.DB.Order("sort_order ASC, created_at DESC").Find(&projects).Error, "Failed to load projects") {
		return
	}
	c.JSON(http.StatusOK, projects)
}

func GetProject(c *gin.Context) {
	id, ok := paramID(c)
	if !ok {
		return
	}
	var project models.Project
	if err := database.DB.First(&project, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
		return
	}
	c.JSON(http.StatusOK, project)
}

func CreateProject(c *gin.Context) {
	var project models.Project
	if err := c.ShouldBindJSON(&project); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := database.DB.Create(&project).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create project"})
		return
	}

	c.JSON(http.StatusCreated, project)
}

func UpdateProject(c *gin.Context) {
	id, ok := paramID(c)
	if !ok {
		return
	}
	var project models.Project
	if err := database.DB.First(&project, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
		return
	}

	var input models.Project
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	err := database.DB.Model(&project).Updates(map[string]interface{}{
		"title":             input.Title,
		"description":       input.Description,
		"image_url":         input.ImageURL,
		"live_url":          input.LiveURL,
		"github_url":        input.GithubURL,
		"tech_stack":        input.TechStack,
		"technical_details": input.TechnicalDetails,
		"media_urls":        input.MediaUrls,
		"featured":          input.Featured,
		"sort_order":        input.SortOrder,
	}).Error
	if dbFailed(c, err, "Failed to update project") {
		return
	}
	c.JSON(http.StatusOK, project)
}

func DeleteProject(c *gin.Context) {
	id, ok := paramID(c)
	if !ok {
		return
	}
	result := database.DB.Delete(&models.Project{}, id)
	if dbFailed(c, result.Error, "Failed to delete project") {
		return
	}
	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Project deleted"})
}
