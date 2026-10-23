package pharmacy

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

func (r *Repository) Create(ctx context.Context, p *Prescription) (*Prescription, error) {
	res, err := r.db.ExecContext(ctx, `
		INSERT INTO prescriptions (patient_id, encounter_id, provider_id, medication_name, dosage, frequency, duration, route, quantity, instructions, created_by)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		p.PatientID, p.EncounterID, p.ProviderID, p.MedicationName, p.Dosage, p.Frequency,
		p.Duration, p.Route, p.Quantity, p.Instructions, p.CreatedBy)
	if err != nil {
		return nil, apperrors.Database("failed to create prescription", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new prescription id", err)
	}
	return r.FindByID(ctx, uint64(id))
}

func (r *Repository) FindByID(ctx context.Context, id uint64) (*Prescription, error) {
	var p Prescription
	err := r.db.GetContext(ctx, &p, `SELECT * FROM prescriptions WHERE id = ? LIMIT 1`, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("prescription not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to find prescription", err)
	}
	return &p, nil
}

func (r *Repository) ListByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Prescription, int64, error) {
	var total int64
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM prescriptions WHERE patient_id = ?`, patientID); err != nil {
		return nil, 0, apperrors.Database("failed to count prescriptions", err)
	}

	var list []Prescription
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM prescriptions WHERE patient_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
		patientID, limit, offset)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list prescriptions", err)
	}
	return list, total, nil
}

// ListAll powers the pharmacist dashboard: every prescription across all
// patients, optionally filtered by status, for the dispensing worklist.
func (r *Repository) ListAll(ctx context.Context, status *Status, limit, offset int) ([]Prescription, int64, error) {
	where := ""
	args := []interface{}{}
	if status != nil {
		where = `WHERE status = ?`
		args = append(args, *status)
	}

	var total int64
	countArgs := append([]interface{}{}, args...)
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM prescriptions `+where, countArgs...); err != nil {
		return nil, 0, apperrors.Database("failed to count prescriptions", err)
	}

	var list []Prescription
	listArgs := append(append([]interface{}{}, args...), limit, offset)
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM prescriptions `+where+` ORDER BY created_at DESC LIMIT ? OFFSET ?`, listArgs...)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list prescriptions", err)
	}
	return list, total, nil
}

func (r *Repository) ListByEncounter(ctx context.Context, encounterID uint64) ([]Prescription, error) {
	var list []Prescription
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM prescriptions WHERE encounter_id = ? ORDER BY created_at DESC`, encounterID)
	if err != nil {
		return nil, apperrors.Database("failed to list prescriptions", err)
	}
	return list, nil
}

func (r *Repository) Dispense(ctx context.Context, id, dispensedBy uint64) error {
	res, err := r.db.ExecContext(ctx, `
		UPDATE prescriptions SET status = 'dispensed', dispensed_at = NOW(), dispensed_by = ?
		WHERE id = ? AND status = 'pending'`, dispensedBy, id)
	if err != nil {
		return apperrors.Database("failed to dispense prescription", err)
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return apperrors.NotFound("prescription not found or not pending")
	}
	return nil
}

func (r *Repository) Cancel(ctx context.Context, id uint64, reason string) error {
	res, err := r.db.ExecContext(ctx, `
		UPDATE prescriptions SET status = 'cancelled', cancellation_reason = ?
		WHERE id = ? AND status = 'pending'`, reason, id)
	if err != nil {
		return apperrors.Database("failed to cancel prescription", err)
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return apperrors.NotFound("prescription not found or not pending")
	}
	return nil
}
