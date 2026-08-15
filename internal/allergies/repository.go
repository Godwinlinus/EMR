package allergies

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

func (r *Repository) Create(ctx context.Context, a *Allergy) (*Allergy, error) {
	res, err := r.db.ExecContext(ctx, `
		INSERT INTO allergies (patient_id, allergen, reaction, severity, notes, created_by)
		VALUES (?, ?, ?, ?, ?, ?)`,
		a.PatientID, a.Allergen, a.Reaction, a.Severity, a.Notes, a.CreatedBy)
	if err != nil {
		return nil, apperrors.Database("failed to create allergy record", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new allergy id", err)
	}
	return r.FindByID(ctx, uint64(id))
}

func (r *Repository) FindByID(ctx context.Context, id uint64) (*Allergy, error) {
	var a Allergy
	err := r.db.GetContext(ctx, &a, `SELECT * FROM allergies WHERE id = ? LIMIT 1`, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("allergy record not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to find allergy record", err)
	}
	return &a, nil
}

func (r *Repository) ListByPatient(ctx context.Context, patientID uint64, includeArchived bool) ([]Allergy, error) {
	query := `SELECT * FROM allergies WHERE patient_id = ?`
	if !includeArchived {
		query += ` AND status = 'active'`
	}
	query += ` ORDER BY created_at DESC`

	var list []Allergy
	if err := r.db.SelectContext(ctx, &list, query, patientID); err != nil {
		return nil, apperrors.Database("failed to list allergies", err)
	}
	return list, nil
}

func (r *Repository) Archive(ctx context.Context, id, actorID uint64, reason string) error {
	res, err := r.db.ExecContext(ctx, `
		UPDATE allergies SET status = 'archived', archived_at = NOW(), archived_by = ?, archived_reason = ?
		WHERE id = ? AND status = 'active'`, actorID, reason, id)
	if err != nil {
		return apperrors.Database("failed to archive allergy record", err)
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return apperrors.NotFound("allergy record not found or already archived")
	}
	return nil
}
