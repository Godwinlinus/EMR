package diagnoses

import "time"

type Type string

const (
	TypePrimary   Type = "primary"
	TypeSecondary Type = "secondary"
)

type Diagnosis struct {
	ID            uint64    `db:"id"`
	PatientID     uint64    `db:"patient_id"`
	EncounterID   uint64    `db:"encounter_id"`
	ProviderID    uint64    `db:"provider_id"`
	DiagnosisType Type      `db:"diagnosis_type"`
	Code          *string   `db:"code"`
	Description   string    `db:"description"`
	Notes         *string   `db:"notes"`
	CreatedAt     time.Time `db:"created_at"`
	UpdatedAt     time.Time `db:"updated_at"`
}
