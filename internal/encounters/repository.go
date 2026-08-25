package encounters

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

func (r *Repository) Create(ctx context.Context, e *Encounter) (*Encounter, error) {
	res, err := r.db.ExecContext(ctx, `
		INSERT INTO encounters (patient_id, provider_id, encounter_type, chief_complaint, created_by)
		VALUES (?, ?, ?, ?, ?)`,
		e.PatientID, e.ProviderID, e.EncounterType, e.ChiefComplaint, e.CreatedBy)
	if err != nil {
		return nil, apperrors.Database("failed to create encounter", err)
	}
	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new encounter id", err)
	}
	return r.FindByID(ctx, uint64(id))
}

func (r *Repository) FindByID(ctx context.Context, id uint64) (*Encounter, error) {
	var e Encounter
	err := r.db.GetContext(ctx, &e, `SELECT * FROM encounters WHERE id = ? LIMIT 1`, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("encounter not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to find encounter", err)
	}
	return &e, nil
}

func (r *Repository) ListByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Encounter, int64, error) {
	var total int64
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM encounters WHERE patient_id = ?`, patientID); err != nil {
		return nil, 0, apperrors.Database("failed to count encounters", err)
	}

	var list []Encounter
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM encounters WHERE patient_id = ? ORDER BY start_time DESC LIMIT ? OFFSET ?`,
		patientID, limit, offset)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list encounters", err)
	}
	return list, total, nil
}

func (r *Repository) Update(ctx context.Context, id uint64, status *Status, chiefComplaint, notes *string) error {
	res, err := r.db.ExecContext(ctx, `
		UPDATE encounters SET
			status = COALESCE(?, status),
			chief_complaint = COALESCE(?, chief_complaint),
			notes = COALESCE(?, notes),
			end_time = CASE WHEN ? = 'completed' THEN NOW() ELSE end_time END
		WHERE id = ?`,
		status, chiefComplaint, notes, status, id)
	if err != nil {
		return apperrors.Database("failed to update encounter", err)
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return apperrors.NotFound("encounter not found")
	}
	return nil
}
