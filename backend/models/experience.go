package models

import "gorm.io/gorm"

type Experience struct {
	gorm.Model
	Company        string `json:"company" binding:"required"`
	Role           string `json:"role" binding:"required"`
	Location       string `json:"location"`
	EmploymentType string `json:"employment_type"`
	StartPeriod    string `json:"start_period" binding:"required"`
	EndPeriod      string `json:"end_period"`
	IsCurrent      bool   `json:"is_current" gorm:"default:false"`
	Description    string `json:"description" gorm:"type:text"`
	TechStack      string `json:"tech_stack"`
	SortOrder      int    `json:"sort_order" gorm:"default:0"`
}
