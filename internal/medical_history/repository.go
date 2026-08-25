package medicalhistory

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

func (r *Repository) Create(ctx context.Context, e *Entry) (*Entry, error) {
	res, err := r.db.ExecContext(ctx, `
		INSERT INTO medical_histories (patient_id, condition_name, notes, diagnosed_date, created_by)
		VALUES (?, ?, ?, ?, ?)`,
		e.PatientID, e.ConditionName, e.Notes, e.DiagnosedDate, e.CreatedBy)
	if err != nil {
		return nil, apperrors.Database("failed to create medical history entry", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new medical history id", err)
	}
	return r.FindByID(ctx, uint64(id))
}

func (r *Repository) FindByID(ctx context.Context, id uint64) (*Entry, error) {
	var e Entry
	err := r.db.GetContext(ctx, &e, `SELECT * FROM medical_histories WHERE id = ? LIMIT 1`, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("medical history entry not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to find medical history entry", err)
	}
	return &e, nil
}

func (r *Repository) ListByPatient(ctx context.Context, patientID uint64) ([]Entry, error) {
	var list []Entry
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM medical_histories WHERE patient_id = ? ORDER BY created_at DESC`, patientID)
	if err != nil {
		return nil, apperrors.Database("failed to list medical history", err)
	}
	return list, nil
}

func (r *Repository) SetStatus(ctx context.Context, id, actorID uint64, status Status, reason string) error {
	var res sql.Result
	var err error
	if status == StatusArchived {
		res, err = r.db.ExecContext(ctx, `
			UPDATE medical_histories SET status = ?, archived_at = ?, archived_by = ?, archived_reason = ?
			WHERE id = ?`, status, time.Now(), actorID, reason, id)
	} else {
		res, err = r.db.ExecContext(ctx, `UPDATE medical_histories SET status = ? WHERE id = ?`, status, id)
	}
	if err != nil {
		return apperrors.Database("failed to update medical history status", err)
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return apperrors.NotFound("medical history entry not found")
	}
	return nil
}
