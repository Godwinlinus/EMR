package roles

import (
	"context"

	"github.com/jmoiron/sqlx"

	apperrors "emr-backend/pkg/errors"
)

type Repository struct {
	db *sqlx.DB
}

func NewRepository(db *sqlx.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) ListRoles(ctx context.Context) ([]Role, error) {
	var list []Role
	if err := r.db.SelectContext(ctx, &list, `SELECT * FROM roles ORDER BY name`); err != nil {
		return nil, apperrors.Database("failed to list roles", err)
	}
	return list, nil
}

func (r *Repository) ListPermissions(ctx context.Context) ([]Permission, error) {
	var list []Permission
	if err := r.db.SelectContext(ctx, &list, `SELECT * FROM permissions ORDER BY name`); err != nil {
		return nil, apperrors.Database("failed to list permissions", err)
	}
	return list, nil
}
