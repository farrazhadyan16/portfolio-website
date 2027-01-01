package models

import "gorm.io/gorm"

type Contact struct {
	gorm.Model
	Email       string `json:"email" gorm:"default:''"`
	Phone       string `json:"phone" gorm:"default:''"`
	Location    string `json:"location" gorm:"default:''"`
	Description string `json:"description" gorm:"type:text"`
	GithubURL   string `json:"github_url" gorm:"default:''"`
	LinkedinURL string `json:"linkedin_url" gorm:"default:''"`
	TwitterURL  string `json:"twitter_url" gorm:"default:''"`
}
