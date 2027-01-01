package models

import "gorm.io/gorm"

type Bio struct {
	gorm.Model
	FullName              string `json:"full_name" gorm:"default:''"`
	Tagline               string `json:"tagline" gorm:"default:''"`
	HeroDescription       string `json:"hero_description" gorm:"type:text;default:''"`
	SkillsDescription     string `json:"skills_description" gorm:"type:text;default:''"`
	ProjectsDescription   string `json:"projects_description" gorm:"type:text;default:''"`
	ExperienceDescription string `json:"experience_description" gorm:"type:text;default:''"`
	OpenToWork            bool   `json:"open_to_opportunities" gorm:"default:true"`
	ProjectsBuilt         int    `json:"projects_built" gorm:"default:5"`
	YearsExp              int    `json:"years_experience" gorm:"default:3"`
	TechCount             int    `json:"technologies_count" gorm:"default:10"`
	About                 string `json:"about" gorm:"type:text;default:''"`
	AboutFeatures         string `json:"about_features" gorm:"type:text;default:''"`
	AvatarURL             string `json:"avatar_url" gorm:"default:''"`
	ResumeURL             string `json:"resume_url" gorm:"default:''"`
}
