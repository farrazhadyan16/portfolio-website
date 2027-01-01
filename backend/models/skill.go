package models

import "gorm.io/gorm"

type Skill struct {
	gorm.Model
	Name        string `json:"name" binding:"required"`
	Category    string `json:"category" binding:"required"`
	Icon        string `json:"icon"`
	BrandColor  string `json:"brand_color"`
	IsPrimary   bool   `json:"is_primary" gorm:"default:false"`
	Description string `json:"description" gorm:"type:text"`
	Proficiency int    `json:"proficiency" gorm:"default:50"`
	SortOrder   int    `json:"sort_order" gorm:"default:0"`
}
