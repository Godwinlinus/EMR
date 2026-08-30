package config

import (
	"crypto/rand"
	"encoding/base64"
	"fmt"
	"os"
	"time"

	"github.com/joho/godotenv"
)

// minJWTSecretLen is the shortest secret worth accepting for HS256; below
// this an offline brute force against a captured token becomes practical.
const minJWTSecretLen = 32

// isLocalEnv reports whether APP_ENV names an environment where a missing
// JWT_SECRET is a developer convenience rather than a deployment fault.
func isLocalEnv(appEnv string) bool {
	return appEnv == "development" || appEnv == "test" || appEnv == "local"
}

func randomSecret() (string, error) {
	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return base64.RawURLEncoding.EncodeToString(b), nil
}

type Config struct {
	AppName string
	AppEnv  string
	AppHost string
	AppPort string

	DBHost     string
	DBPort     string
	DBName     string
	DBUser     string
	DBPassword string

	JWTSecret        string
	JWTAccessExpiry  time.Duration
	JWTRefreshExpiry time.Duration

	LogLevel string

	CORSOrigins string

	TZ string
}

func Load() (*Config, error) {
	// .env is optional: in production the environment is set by the host, not a file.
	_ = godotenv.Load()

	cfg := &Config{
		AppName: getEnv("APP_NAME", "EMR"),
		AppEnv:  getEnv("APP_ENV", "development"),
		AppHost: getEnv("APP_HOST", "0.0.0.0"),
		AppPort: getEnv("APP_PORT", "8080"),

		DBHost:     getEnv("DB_HOST", "127.0.0.1"),
		DBPort:     getEnv("DB_PORT", "3306"),
		DBName:     getEnv("DB_NAME", "emr"),
		DBUser:     getEnv("DB_USER", "emr_user"),
		DBPassword: os.Getenv("DB_PASSWORD"),

		JWTSecret: os.Getenv("JWT_SECRET"),

		LogLevel: getEnv("LOG_LEVEL", "info"),

		CORSOrigins: getEnv("CORS_ORIGINS", "http://localhost:3000"),

		TZ: getEnv("TZ", "Africa/Lagos"),
	}

	accessExpiry, err := time.ParseDuration(getEnv("JWT_ACCESS_EXPIRY", "15m"))
	if err != nil {
		return nil, fmt.Errorf("invalid JWT_ACCESS_EXPIRY: %w", err)
	}
	cfg.JWTAccessExpiry = accessExpiry

	refreshExpiry, err := time.ParseDuration(getEnv("JWT_REFRESH_EXPIRY", "168h"))
	if err != nil {
		return nil, fmt.Errorf("invalid JWT_REFRESH_EXPIRY: %w", err)
	}
	cfg.JWTRefreshExpiry = refreshExpiry

	// Fail closed: only an explicitly local environment may fall back to a
	// generated secret. Keying off "is production" instead meant any
	// unrecognised APP_ENV (unset, "prod", "staging") silently signed tokens
	// with a hardcoded key that is visible in the repository.
	if cfg.JWTSecret == "" {
		if !isLocalEnv(cfg.AppEnv) {
			return nil, fmt.Errorf("JWT_SECRET must be set when APP_ENV is %q", cfg.AppEnv)
		}

		// Random per boot, so a forgotten secret invalidates tokens on restart
		// rather than making every developer's tokens interchangeable.
		secret, err := randomSecret()
		if err != nil {
			return nil, fmt.Errorf("failed to generate a development JWT secret: %w", err)
		}
		cfg.JWTSecret = secret
	}

	if len(cfg.JWTSecret) < minJWTSecretLen {
		return nil, fmt.Errorf("JWT_SECRET must be at least %d characters", minJWTSecretLen)
	}

	return cfg, nil
}

func (c *Config) DSN() string {
	// parseTime=true lets MySQL DATETIME/TIMESTAMP columns scan directly into time.Time.
	return fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?parseTime=true&loc=Local&multiStatements=false",
		c.DBUser, c.DBPassword, c.DBHost, c.DBPort, c.DBName)
}

func (c *Config) Addr() string {
	return fmt.Sprintf("%s:%s", c.AppHost, c.AppPort)
}

func getEnv(key, fallback string) string {
	if v, ok := os.LookupEnv(key); ok && v != "" {
		return v
	}
	return fallback
}
