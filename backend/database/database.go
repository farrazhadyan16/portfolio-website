package database

import (
	"fmt"
	"log"
	"time"

	"portfolio-backend/config"
	"portfolio-backend/models"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

func Init() {
	cfg := config.Load()
	dsn := fmt.Sprintf(
		"host=%s user=%s password=%s dbname=%s port=%s sslmode=%s",
		cfg.DBHost,
		cfg.DBUser,
		cfg.DBPassword,
		cfg.DBName,
		cfg.DBPort,
		cfg.DBSSLMode,
	)

	var err error
	for i := 1; i <= 10; i++ {
		DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{
			Logger: logger.Default.LogMode(logger.Warn),
		})
		if err == nil {
			break
		}

		log.Printf("Database connection attempt %d/10 failed: %v", i, err)
		time.Sleep(2 * time.Second)
	}

	if err != nil {
		log.Fatal("Failed to connect to database after retries:", err)
	}

	// Auto migrate
	err = DB.AutoMigrate(
		&models.User{},
		&models.Bio{},
		&models.Project{},
		&models.Experience{},
		&models.Skill{},
		&models.Contact{},
		&models.Message{},
	)
	if err != nil {
		log.Fatal("Failed to migrate database:", err)
	}

	seed()
}

func seed() {
	cfg := config.Load()

	// Ensure configured admin credentials always exist and remain usable.
	var admin models.User
	result := DB.Where("username = ?", cfg.AdminUser).Limit(1).Find(&admin)
	if result.Error != nil {
		log.Println("Failed to query admin user:", result.Error)
	} else if result.RowsAffected == 0 {
		hash, _ := bcrypt.GenerateFromPassword([]byte(cfg.AdminPass), bcrypt.DefaultCost)
		DB.Create(&models.User{
			Username:     cfg.AdminUser,
			PasswordHash: string(hash),
		})
		log.Println("Seeded default admin user")
	} else {
		if bcrypt.CompareHashAndPassword([]byte(admin.PasswordHash), []byte(cfg.AdminPass)) != nil {
			hash, _ := bcrypt.GenerateFromPassword([]byte(cfg.AdminPass), bcrypt.DefaultCost)
			if err := DB.Model(&admin).Update("password_hash", string(hash)).Error; err != nil {
				log.Println("Failed to sync admin password from environment:", err)
			} else {
				log.Println("Synced admin password from environment")
			}
		}
	}

	// Seed empty bio if not exists
	var bioCount int64
	DB.Model(&models.Bio{}).Count(&bioCount)
	if bioCount == 0 {
		DB.Create(&models.Bio{
			FullName:              "Your Name",
			Tagline:               "Full Stack Developer",
			HeroDescription:       "Passionate developer crafting digital experiences with clean code and creative design. Let's build something amazing together.",
			SkillsDescription:     "Technologies I use to bring ideas to life",
			ProjectsDescription:   "A curated list of production work, experiments, and build-in-public projects.",
			ExperienceDescription: "Professional journey and the impact I've made along the way.",
			OpenToWork:            true,
			ProjectsBuilt:         5,
			YearsExp:              3,
			TechCount:             10,
			About:                 "Write something about yourself here.",
		})
		log.Println("Seeded default bio")
	}

	// Seed empty contact if not exists
	var contactCount int64
	DB.Model(&models.Contact{}).Count(&contactCount)
	if contactCount == 0 {
		DB.Create(&models.Contact{
			Email: "hello@example.com",
		})
		log.Println("Seeded default contact")
	}

	// Seed sample experiences if not exists
	var experienceCount int64
	DB.Model(&models.Experience{}).Count(&experienceCount)
	if experienceCount == 0 {
		DB.Create(&models.Experience{
			Company:        "Acme Digital",
			Role:           "Frontend Developer",
			Location:       "Jakarta, Indonesia",
			EmploymentType: "Full-time",
			StartPeriod:    "Jan 2022",
			EndPeriod:      "Dec 2023",
			IsCurrent:      false,
			Description:    "Built responsive product pages and internal dashboards with strong focus on accessibility and performance.",
			TechStack:      "React, TypeScript, Tailwind, REST API",
			SortOrder:      1,
		})

		DB.Create(&models.Experience{
			Company:        "Nova Labs",
			Role:           "Full Stack Engineer",
			Location:       "Remote",
			EmploymentType: "Contract",
			StartPeriod:    "Jan 2024",
			EndPeriod:      "",
			IsCurrent:      true,
			Description:    "Developing APIs and admin workflows, plus deployment automation for faster release cycles.",
			TechStack:      "Go, Gin, PostgreSQL, Docker, React",
			SortOrder:      2,
		})

		log.Println("Seeded default experiences")
	}
}
