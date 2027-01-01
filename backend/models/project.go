package models

import "gorm.io/gorm"

type Project struct {
	gorm.Model
	Title            string `json:"title" binding:"required"`
	Description      string `json:"description" gorm:"type:text"`
	ImageURL         string `json:"image_url"`
	LiveURL          string `json:"live_url"`
	GithubURL        string `json:"github_url"`
	TechStack        string `json:"tech_stack"`
	TechnicalDetails string `json:"technical_details" gorm:"type:text"`
	MediaUrls        string `json:"media_urls" gorm:"type:text"`
	Featured         bool   `json:"featured" gorm:"default:false"`
	SortOrder        int    `json:"sort_order" gorm:"default:0"`
}
