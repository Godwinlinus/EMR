package users

import (
	"context"
	"database/sql"
	"errors"
	"strings"

	"github.com/jmoiron/sqlx"

	apperrors "emr-backend/pkg/errors"
)

type Repository struct {
	db *sqlx.DB
}

func NewRepository(db *sqlx.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) FindByUsername(ctx context.Context, username string) (*User, error) {
	var u User
	err := r.db.GetContext(ctx, &u, `SELECT * FROM users WHERE username = ? LIMIT 1`, username)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("user not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to find user", err)
	}
	return &u, nil
}

func (r *Repository) FindByID(ctx context.Context, id uint64) (*User, error) {
	var u User
	err := r.db.GetContext(ctx, &u, `SELECT * FROM users WHERE id = ? LIMIT 1`, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("user not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to find user", err)
	}
	return &u, nil
}

// Create inserts the user and assigns roles inside a single transaction —
// a user must never exist without at least one role attached.
func (r *Repository) Create(ctx context.Context, u *User, roleIDs []uint64) (*User, error) {
	tx, err := r.db.BeginTxx(ctx, nil)
	if err != nil {
		return nil, apperrors.Database("failed to start transaction", err)
	}
	defer tx.Rollback()

	res, err := tx.ExecContext(ctx, `
		INSERT INTO users (username, email, password_hash, full_name, phone, status)
		VALUES (?, ?, ?, ?, ?, ?)`,
		u.Username, u.Email, u.PasswordHash, u.FullName, u.Phone, StatusActive)
	if err != nil {
		if isDuplicateKeyErr(err) {
			return nil, apperrors.Conflict("username or email already exists")
		}
		return nil, apperrors.Database("failed to create user", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new user id", err)
	}

	for _, roleID := range roleIDs {
		if _, err := tx.ExecContext(ctx,
			`INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)`, id, roleID); err != nil {
			return nil, apperrors.Database("failed to assign role", err)
		}
	}

	if err := tx.Commit(); err != nil {
		return nil, apperrors.Database("failed to commit user creation", err)
	}

	return r.FindByID(ctx, uint64(id))
}

func (r *Repository) List(ctx context.Context, limit, offset int) ([]User, int64, error) {
	var total int64
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM users`); err != nil {
		return nil, 0, apperrors.Database("failed to count users", err)
	}

	var list []User
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?`, limit, offset)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list users", err)
	}
	return list, total, nil
}

func (r *Repository) UpdateStatus(ctx context.Context, id uint64, status Status) error {
	res, err := r.db.ExecContext(ctx, `UPDATE users SET status = ? WHERE id = ?`, status, id)
	if err != nil {
		return apperrors.Database("failed to update user status", err)
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return apperrors.NotFound("user not found")
	}
	return nil
}

func (r *Repository) UpdateLastLogin(ctx context.Context, id uint64) error {
	_, err := r.db.ExecContext(ctx, `UPDATE users SET last_login_at = NOW() WHERE id = ?`, id)
	if err != nil {
		return apperrors.Database("failed to update last login", err)
	}
	return nil
}

// RolesAndPermissions resolves everything a token needs to authorize
// requests: role names and the flattened, deduplicated permission set.
func (r *Repository) RolesAndPermissions(ctx context.Context, userID uint64) ([]string, []string, error) {
	var roles []string
	err := r.db.SelectContext(ctx, &roles, `
		SELECT r.name FROM roles r
		JOIN user_roles ur ON ur.role_id = r.id
		WHERE ur.user_id = ?`, userID)
	if err != nil {
		return nil, nil, apperrors.Database("failed to load roles", err)
	}

	var permissions []string
	err = r.db.SelectContext(ctx, &permissions, `
		SELECT DISTINCT p.name FROM permissions p
		JOIN role_permissions rp ON rp.permission_id = p.id
		JOIN user_roles ur ON ur.role_id = rp.role_id
		WHERE ur.user_id = ?`, userID)
	if err != nil {
		return nil, nil, apperrors.Database("failed to load permissions", err)
	}

	return roles, permissions, nil
}

func isDuplicateKeyErr(err error) bool {
	return err != nil && strings.Contains(err.Error(), "Duplicate entry")
}
