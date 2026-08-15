package jwtauth

import (
	"testing"
	"time"
)

func TestGenerateAndParseAccessToken(t *testing.T) {
	roles := []string{"DOCTOR"}
	permissions := []string{"patients.view", "encounters.create"}

	token, err := GenerateAccessToken("test-secret", time.Minute, 42, "dr.jane", roles, permissions)
	if err != nil {
		t.Fatalf("GenerateAccessToken() error = %v", err)
	}

	claims, err := ParseAccessToken("test-secret", token)
	if err != nil {
		t.Fatalf("ParseAccessToken() error = %v", err)
	}

	if claims.UserID != 42 {
		t.Errorf("UserID = %d, want 42", claims.UserID)
	}
	if claims.Username != "dr.jane" {
		t.Errorf("Username = %q, want %q", claims.Username, "dr.jane")
	}
	if len(claims.Permissions) != 2 || claims.Permissions[1] != "encounters.create" {
		t.Errorf("Permissions = %v, want %v", claims.Permissions, permissions)
	}
}

func TestParseAccessTokenRejectsWrongSecret(t *testing.T) {
	token, err := GenerateAccessToken("secret-a", time.Minute, 1, "user", nil, nil)
	if err != nil {
		t.Fatalf("GenerateAccessToken() error = %v", err)
	}

	if _, err := ParseAccessToken("secret-b", token); err == nil {
		t.Fatal("ParseAccessToken() should reject a token signed with a different secret")
	}
}

func TestParseAccessTokenRejectsExpiredToken(t *testing.T) {
	token, err := GenerateAccessToken("test-secret", -time.Minute, 1, "user", nil, nil)
	if err != nil {
		t.Fatalf("GenerateAccessToken() error = %v", err)
	}

	if _, err := ParseAccessToken("test-secret", token); err == nil {
		t.Fatal("ParseAccessToken() should reject an expired token")
	}
}
