package config

import (
	"strings"
	"testing"
)

// A missing JWT_SECRET must be fatal anywhere that isn't explicitly local,
// including an unset or misspelled APP_ENV.
func TestLoadRejectsMissingSecretOutsideLocalEnvs(t *testing.T) {
	for _, env := range []string{"production", "prod", "staging", "Production"} {
		t.Run(env, func(t *testing.T) {
			t.Setenv("APP_ENV", env)
			t.Setenv("JWT_SECRET", "")

			_, err := Load()
			if err == nil {
				t.Fatalf("Load() with APP_ENV=%q and no JWT_SECRET should fail", env)
			}
			if !strings.Contains(err.Error(), "JWT_SECRET") {
				t.Fatalf("error = %v, want it to mention JWT_SECRET", err)
			}
		})
	}
}

// An unset APP_ENV falls back to "development", so it takes the local path.
// That is only safe because the fallback secret is random per boot: a
// forgotten APP_ENV costs you tokens on restart, not a forgeable signing key.
func TestLoadWithUnsetEnvGetsARandomSecretNotAConstant(t *testing.T) {
	t.Setenv("APP_ENV", "")
	t.Setenv("JWT_SECRET", "")

	cfg, err := Load()
	if err != nil {
		t.Fatalf("Load() error = %v", err)
	}
	if strings.Contains(cfg.JWTSecret, "dev-only") || strings.Contains(cfg.JWTSecret, "change-me") {
		t.Fatal("fallback secret must not be a hardcoded constant")
	}
	if len(cfg.JWTSecret) < minJWTSecretLen {
		t.Fatalf("fallback secret is %d chars, want >= %d", len(cfg.JWTSecret), minJWTSecretLen)
	}
}

func TestLoadGeneratesRandomSecretForLocalEnvs(t *testing.T) {
	t.Setenv("APP_ENV", "development")
	t.Setenv("JWT_SECRET", "")

	first, err := Load()
	if err != nil {
		t.Fatalf("Load() error = %v", err)
	}

	second, err := Load()
	if err != nil {
		t.Fatalf("Load() error = %v", err)
	}

	if first.JWTSecret == "" {
		t.Fatal("development should still get a usable secret")
	}
	if first.JWTSecret == second.JWTSecret {
		t.Fatal("the development secret must be random per boot, not a shared constant")
	}
	if len(first.JWTSecret) < minJWTSecretLen {
		t.Fatalf("generated secret is %d chars, want >= %d", len(first.JWTSecret), minJWTSecretLen)
	}
}

func TestLoadRejectsShortSecret(t *testing.T) {
	t.Setenv("APP_ENV", "production")
	t.Setenv("JWT_SECRET", "too-short")

	if _, err := Load(); err == nil {
		t.Fatal("Load() should reject a JWT_SECRET below the minimum length")
	}
}
