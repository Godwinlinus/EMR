package notifications

import (
	"context"
	"database/sql"
	"errors"

	"github.com/jmoiron/sqlx"

	apperrors "emr-backend/pkg/errors"
)

type Repository struct {
	db *sqlx.DB
}

func NewRepository(db *sqlx.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) Create(ctx context.Context, userID uint64, typ, title, message string, data []byte) (*Notification, error) {
	res, err := r.db.ExecContext(ctx, `
		INSERT INTO notifications (user_id, type, title, message, data)
		VALUES (?, ?, ?, ?, ?)`,
		userID, typ, title, message, data)
	if err != nil {
		return nil, apperrors.Database("failed to create notification", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new notification id", err)
	}
	return r.FindByID(ctx, uint64(id))
}

func (r *Repository) FindByID(ctx context.Context, id uint64) (*Notification, error) {
	var n Notification
	err := r.db.GetContext(ctx, &n, `SELECT * FROM notifications WHERE id = ? LIMIT 1`, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("notification not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to find notification", err)
	}
	return &n, nil
}

// UserIDsByRole resolves the currently active users holding roleName — lets
// a caller (e.g. pharmacy on a new prescription) fan a notification out to
// every holder of a role without needing to know anything about roles or
// users itself.
func (r *Repository) UserIDsByRole(ctx context.Context, roleName string) ([]uint64, error) {
	var ids []uint64
	err := r.db.SelectContext(ctx, &ids, `
		SELECT u.id FROM users u
		JOIN user_roles ur ON ur.user_id = u.id
		JOIN roles r ON r.id = ur.role_id
		WHERE r.name = ? AND u.status = 'active'`, roleName)
	if err != nil {
		return nil, apperrors.Database("failed to resolve role recipients", err)
	}
	return ids, nil
}

func (r *Repository) ListByUser(ctx context.Context, userID uint64, unreadOnly bool, limit, offset int) ([]Notification, int64, error) {
	where := `WHERE user_id = ?`
	if unreadOnly {
		where += ` AND read_at IS NULL`
	}

	var total int64
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM notifications `+where, userID); err != nil {
		return nil, 0, apperrors.Database("failed to count notifications", err)
	}

	var list []Notification
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM notifications `+where+` ORDER BY created_at DESC LIMIT ? OFFSET ?`,
		userID, limit, offset)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list notifications", err)
	}
	return list, total, nil
}

func (r *Repository) MarkRead(ctx context.Context, id, userID uint64) error {
	res, err := r.db.ExecContext(ctx, `
		UPDATE notifications SET read_at = NOW() WHERE id = ? AND user_id = ? AND read_at IS NULL`, id, userID)
	if err != nil {
		return apperrors.Database("failed to mark notification read", err)
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return apperrors.NotFound("notification not found or already read")
	}
	return nil
}

func (r *Repository) MarkAllRead(ctx context.Context, userID uint64) error {
	if _, err := r.db.ExecContext(ctx, `UPDATE notifications SET read_at = NOW() WHERE user_id = ? AND read_at IS NULL`, userID); err != nil {
		return apperrors.Database("failed to mark notifications read", err)
	}
	return nil
}
