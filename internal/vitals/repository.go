package vitals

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

func (r *Repository) Create(ctx context.Context, v *Vitals) (*Vitals, error) {
	res, err := r.db.ExecContext(ctx, `
		INSERT INTO vitals (
			patient_id, encounter_id, temperature_celsius,
			blood_pressure_systolic, blood_pressure_diastolic, heart_rate,
			respiratory_rate, oxygen_saturation, weight_kg, height_cm, bmi, pain_score, recorded_by
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		v.PatientID, v.EncounterID, v.TemperatureCelsius,
		v.BloodPressureSystolic, v.BloodPressureDiastolic, v.HeartRate,
		v.RespiratoryRate, v.OxygenSaturation, v.WeightKg, v.HeightCm, v.BMI, v.PainScore, v.RecordedBy)
	if err != nil {
		return nil, apperrors.Database("failed to record vitals", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new vitals id", err)
	}

	var created Vitals
	if err := r.db.GetContext(ctx, &created, `SELECT * FROM vitals WHERE id = ?`, id); err != nil {
		return nil, apperrors.Database("failed to load recorded vitals", err)
	}
	return &created, nil
}

func (r *Repository) ListByEncounter(ctx context.Context, encounterID uint64) ([]Vitals, error) {
	var list []Vitals
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM vitals WHERE encounter_id = ? ORDER BY created_at`, encounterID)
	if err != nil {
		return nil, apperrors.Database("failed to list vitals", err)
	}
	return list, nil
}

func (r *Repository) ListByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Vitals, int64, error) {
	var total int64
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM vitals WHERE patient_id = ?`, patientID); err != nil {
		return nil, 0, apperrors.Database("failed to count vitals", err)
	}

	var list []Vitals
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM vitals WHERE patient_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
		patientID, limit, offset)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list vitals", err)
	}
	return list, total, nil
}
