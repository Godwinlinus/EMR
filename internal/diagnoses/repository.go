package diagnoses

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

func (r *Repository) Create(ctx context.Context, d *Diagnosis) (*Diagnosis, error) {
	res, err := r.db.ExecContext(ctx, `
		INSERT INTO diagnoses (patient_id, encounter_id, provider_id, diagnosis_type, code, description, notes)
		VALUES (?, ?, ?, ?, ?, ?, ?)`,
		d.PatientID, d.EncounterID, d.ProviderID, d.DiagnosisType, d.Code, d.Description, d.Notes)
	if err != nil {
		return nil, apperrors.Database("failed to create diagnosis", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new diagnosis id", err)
	}

	var created Diagnosis
	if err := r.db.GetContext(ctx, &created, `SELECT * FROM diagnoses WHERE id = ?`, id); err != nil {
		return nil, apperrors.Database("failed to load created diagnosis", err)
	}
	return &created, nil
}

func (r *Repository) ListByEncounter(ctx context.Context, encounterID uint64) ([]Diagnosis, error) {
	var list []Diagnosis
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM diagnoses WHERE encounter_id = ? ORDER BY created_at`, encounterID)
	if err != nil {
		return nil, apperrors.Database("failed to list diagnoses", err)
	}
	return list, nil
}

func (r *Repository) ListByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Diagnosis, int64, error) {
	var total int64
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM diagnoses WHERE patient_id = ?`, patientID); err != nil {
		return nil, 0, apperrors.Database("failed to count diagnoses", err)
	}

	var list []Diagnosis
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM diagnoses WHERE patient_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
		patientID, limit, offset)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list diagnoses", err)
	}
	return list, total, nil
}
