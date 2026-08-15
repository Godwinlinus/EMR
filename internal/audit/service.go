// Package audit implements the append-only audit trail required by spec
// section 22/45: every sensitive operation (create/update/delete on
// clinical or financial data, login/logout, password changes) must leave a
// traceable record. Nothing outside this package ever updates or deletes a
// row in audit_logs.
package audit

import (
	"context"
	"database/sql"
	"encoding/json"

	"github.com/jmoiron/sqlx"
	"github.com/rs/zerolog"
)

// execer is satisfied by both *sqlx.DB and *sqlx.Tx, so callers running a
// multi-step business transaction can log the audit entry inside the same
// transaction — it commits or rolls back atomically with the business write.
type execer interface {
	ExecContext(ctx context.Context, query string, args ...interface{}) (sql.Result, error)
}

type Service struct {
	db  *sqlx.DB
	log zerolog.Logger
}

func NewService(db *sqlx.DB, log zerolog.Logger) *Service {
	return &Service{db: db, log: log}
}

// Log records an entry outside of any business transaction. Used for events
// that aren't part of a larger multi-step write (e.g. login, logout).
// A failure to write the audit record is logged but does not fail the
// caller's request — losing an audit line must never take down auth.
func (s *Service) Log(ctx context.Context, e Entry) {
	if err := insert(ctx, s.db, e); err != nil {
		s.log.Error().Err(err).Str("module", e.Module).Str("action", string(e.Action)).
			Msg("failed to write audit log")
	}
}

// LogTx records an entry as part of an in-flight transaction. If the audit
// insert fails, the caller's transaction should be rolled back too, so the
// error is returned rather than swallowed.
func (s *Service) LogTx(ctx context.Context, tx *sqlx.Tx, e Entry) error {
	return insert(ctx, tx, e)
}

func insert(ctx context.Context, exec execer, e Entry) error {
	oldJSON, err := marshal(e.OldData)
	if err != nil {
		return err
	}
	newJSON, err := marshal(e.NewData)
	if err != nil {
		return err
	}

	_, err = exec.ExecContext(ctx, `
		INSERT INTO audit_logs (user_id, action, module, entity_type, entity_id, old_data, new_data, ip_address)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
		e.UserID, e.Action, e.Module, e.EntityType, e.EntityID, oldJSON, newJSON, e.IPAddress)
	return err
}

func marshal(v interface{}) ([]byte, error) {
	if v == nil {
		return nil, nil
	}
	return json.Marshal(v)
}
