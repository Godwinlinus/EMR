package idempotency

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/go-sql-driver/mysql"
	"github.com/jmoiron/sqlx"
	"github.com/rs/zerolog"

	apperrors "emr-backend/pkg/errors"
)

// keyTTL bounds how long a claim is honored before it's reclaimable —
// covers both normal expiry and a crashed request stuck in_progress.
const keyTTL = 24 * time.Hour

const mysqlErrDupEntry = 1062

type Service struct {
	db  *sqlx.DB
	log zerolog.Logger
}

func NewService(db *sqlx.DB, log zerolog.Logger) *Service {
	return &Service{db: db, log: log}
}

// outcome tells Middleware what to do with the request.
type outcome struct {
	owned    bool    // claimed the key — run the handler, then Complete/Release.
	replay   *Record // a completed response to send back unchanged.
	conflict bool    // another request is currently mid-flight for this key.
}

// claim attempts to become the sole owner of (key, userID, method, path).
// Safety comes from the table's UNIQUE constraint, not app-level locking.
func (s *Service) claim(ctx context.Context, key string, userID uint64, method, path, hash string) (outcome, error) {
	_, err := s.db.ExecContext(ctx, `
		INSERT INTO idempotency_keys (idempotency_key, user_id, method, path, request_hash, status)
		VALUES (?, ?, ?, ?, ?, 'in_progress')`,
		key, userID, method, path, hash)
	if err == nil {
		return outcome{owned: true}, nil
	}

	var mysqlErr *mysql.MySQLError
	if !errors.As(err, &mysqlErr) || mysqlErr.Number != mysqlErrDupEntry {
		return outcome{}, apperrors.Database("failed to claim idempotency key", err)
	}

	var existing Record
	err = s.db.GetContext(ctx, &existing, `
		SELECT * FROM idempotency_keys WHERE idempotency_key = ? AND user_id = ? AND method = ? AND path = ?`,
		key, userID, method, path)
	if errors.Is(err, sql.ErrNoRows) {
		// Row was deleted (release) between our insert and this lookup.
		return outcome{conflict: true}, nil
	}
	if err != nil {
		return outcome{}, apperrors.Database("failed to load idempotency key", err)
	}

	if time.Since(existing.CreatedAt) > keyTTL {
		reclaimed, err := s.reclaim(ctx, existing, hash)
		if err != nil {
			return outcome{}, err
		}
		if !reclaimed {
			return outcome{conflict: true}, nil // lost the race to another reclaimer
		}
		return outcome{owned: true}, nil
	}

	if existing.Status == StatusInProgress {
		return outcome{conflict: true}, nil
	}

	if existing.RequestHash != hash {
		return outcome{}, apperrors.Conflict("this idempotency key was already used with a different request")
	}

	rec := existing
	return outcome{replay: &rec}, nil
}

// reclaim resets an expired row to in_progress. The WHERE clause is a
// compare-and-swap, so a concurrent reclaimer can't also believe it won.
func (s *Service) reclaim(ctx context.Context, existing Record, hash string) (bool, error) {
	res, err := s.db.ExecContext(ctx, `
		UPDATE idempotency_keys
		SET request_hash = ?, status = 'in_progress', response_status = NULL, response_body = NULL,
		    created_at = NOW(), updated_at = NOW()
		WHERE id = ? AND status = ? AND created_at = ?`,
		hash, existing.ID, existing.Status, existing.CreatedAt)
	if err != nil {
		return false, apperrors.Database("failed to reclaim idempotency key", err)
	}
	affected, _ := res.RowsAffected()
	return affected > 0, nil
}

// complete caches the response so a retry with this key replays it.
// Failure is logged, not returned — a retry just re-executes instead.
func (s *Service) complete(ctx context.Context, key string, userID uint64, method, path string, status int, body []byte) {
	bodyStr := string(body)
	if _, err := s.db.ExecContext(ctx, `
		UPDATE idempotency_keys SET status = 'completed', response_status = ?, response_body = ?
		WHERE idempotency_key = ? AND user_id = ? AND method = ? AND path = ?`,
		status, bodyStr, key, userID, method, path); err != nil {
		s.log.Error().Err(err).Str("key", key).Msg("failed to persist idempotent response")
	}
}

// release drops a claim after its request failed, so the same key can be
// retried immediately instead of waiting out the TTL.
func (s *Service) release(ctx context.Context, key string, userID uint64, method, path string) {
	if _, err := s.db.ExecContext(ctx, `
		DELETE FROM idempotency_keys
		WHERE idempotency_key = ? AND user_id = ? AND method = ? AND path = ? AND status = 'in_progress'`,
		key, userID, method, path); err != nil {
		s.log.Error().Err(err).Str("key", key).Msg("failed to release idempotency key")
	}
}
