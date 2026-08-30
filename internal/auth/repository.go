package auth

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/jmoiron/sqlx"

	apperrors "emr-backend/pkg/errors"
)

type Repository struct {
	db *sqlx.DB
}

func NewRepository(db *sqlx.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) CreateSession(ctx context.Context, userID uint64, tokenHash, userAgent, ip string, expiresAt time.Time) error {
	_, err := r.db.ExecContext(ctx, `
		INSERT INTO sessions (user_id, refresh_token_hash, user_agent, ip_address, expires_at)
		VALUES (?, ?, ?, ?, ?)`, userID, tokenHash, userAgent, ip, expiresAt)
	if err != nil {
		return apperrors.Database("failed to create session", err)
	}
	return nil
}

func (r *Repository) FindActiveByHash(ctx context.Context, tokenHash string) (*Session, error) {
	var s Session
	err := r.db.GetContext(ctx, &s, `
		SELECT * FROM sessions
		WHERE refresh_token_hash = ? AND revoked_at IS NULL AND expires_at > NOW()
		LIMIT 1`, tokenHash)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.Unauthorized("session not found or expired")
	}
	if err != nil {
		return nil, apperrors.Database("failed to look up session", err)
	}
	return &s, nil
}

// FindByHash returns the session for a token hash regardless of whether it
// has been revoked or expired. Refresh uses it to tell "no such token" apart
// from "a token we already rotated away" — the latter means two parties hold
// the same refresh token, which is the signature of a stolen one.
func (r *Repository) FindByHash(ctx context.Context, tokenHash string) (*Session, error) {
	var s Session
	err := r.db.GetContext(ctx, &s, `
		SELECT * FROM sessions
		WHERE refresh_token_hash = ?
		LIMIT 1`, tokenHash)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, apperrors.Database("failed to look up session", err)
	}
	return &s, nil
}

// RevokeAllForUser kills every live session a user has. Called when a
// replayed refresh token indicates the user's token family is compromised.
func (r *Repository) RevokeAllForUser(ctx context.Context, userID uint64) error {
	_, err := r.db.ExecContext(ctx, `
		UPDATE sessions SET revoked_at = NOW()
		WHERE user_id = ? AND revoked_at IS NULL`, userID)
	if err != nil {
		return apperrors.Database("failed to revoke user sessions", err)
	}
	return nil
}

func (r *Repository) Revoke(ctx context.Context, id uint64) error {
	_, err := r.db.ExecContext(ctx, `UPDATE sessions SET revoked_at = NOW() WHERE id = ?`, id)
	if err != nil {
		return apperrors.Database("failed to revoke session", err)
	}
	return nil
}

func (r *Repository) RevokeByHash(ctx context.Context, tokenHash string) error {
	_, err := r.db.ExecContext(ctx, `UPDATE sessions SET revoked_at = NOW() WHERE refresh_token_hash = ?`, tokenHash)
	if err != nil {
		return apperrors.Database("failed to revoke session", err)
	}
	return nil
}
