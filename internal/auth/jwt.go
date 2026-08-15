package auth

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"time"

	"emr-backend/pkg/jwtauth"
)

type TokenPair struct {
	AccessToken  string `json:"access_token"`
	RefreshToken string `json:"refresh_token"`
	ExpiresIn    int64  `json:"expires_in"`
}

func generateAccessToken(secret string, expiry time.Duration, userID uint64, username string, roles, permissions []string) (string, error) {
	return jwtauth.GenerateAccessToken(secret, expiry, userID, username, roles, permissions)
}

// generateRefreshToken returns a random opaque token plus the SHA-256 hash
// that gets persisted. Only the hash ever touches the database, so a leak
// of the sessions table doesn't hand out usable refresh tokens.
func generateRefreshToken() (raw string, hash string, err error) {
	b := make([]byte, 32)
	if _, err = rand.Read(b); err != nil {
		return "", "", err
	}
	raw = base64.RawURLEncoding.EncodeToString(b)
	hash = hashToken(raw)
	return raw, hash, nil
}

func hashToken(raw string) string {
	sum := sha256.Sum256([]byte(raw))
	return hex.EncodeToString(sum[:])
}
