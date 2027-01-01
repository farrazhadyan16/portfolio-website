package config

import (
	"errors"
	"os"
)

type Config struct {
	JWTSecret    string
	AdminUser    string
	AdminPass    string
	DBHost       string
	DBPort       string
	DBUser       string
	DBPassword   string
	DBName       string
	DBSSLMode    string
	UploadPath   string
	Port         string
	AllowOrigins string
}

func Load() *Config {
	return &Config{
		JWTSecret:    getEnv("JWT_SECRET", "super-secret-key-change-me"),
		AdminUser:    getEnv("ADMIN_USER", "admin"),
		AdminPass:    getEnv("ADMIN_PASS", "admin123"),
		DBHost:       getEnv("DB_HOST", "localhost"),
		DBPort:       getEnv("DB_PORT", "5432"),
		DBUser:       getEnv("DB_USER", "postgres"),
		DBPassword:   getEnv("DB_PASSWORD", "postgres"),
		DBName:       getEnv("DB_NAME", "portfolio"),
		DBSSLMode:    getEnv("DB_SSLMODE", "disable"),
		UploadPath:   getEnv("UPLOAD_PATH", "./uploads"),
		Port:         getEnv("PORT", "8080"),
		AllowOrigins: getEnv("ALLOW_ORIGINS", "http://localhost:5173"),
	}
}

func getEnv(key, fallback string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}
	return fallback
}

// CheckSecrets reports a JWT secret or admin password that is missing, still
// the built-in default, or too short to be safe on the public internet.
func (c *Config) CheckSecrets() error {
	var problems []error
	if os.Getenv("JWT_SECRET") == "" || c.JWTSecret == "super-secret-key-change-me" || len(c.JWTSecret) < 32 {
		problems = append(problems, errors.New("JWT_SECRET must be set to a random value of at least 32 characters"))
	}
	if os.Getenv("ADMIN_PASS") == "" || c.AdminPass == "admin123" || len(c.AdminPass) < 10 {
		problems = append(problems, errors.New("ADMIN_PASS must be set to a non-default password of at least 10 characters"))
	}
	return errors.Join(problems...)
}
