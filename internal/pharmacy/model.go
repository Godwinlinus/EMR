package pharmacy

import "time"

type Status string

const (
	StatusPending   Status = "pending"
	StatusDispensed Status = "dispensed"
	StatusCancelled Status = "cancelled"
)

type Prescription struct {
	ID                 uint64     `db:"id"`
	PatientID          uint64     `db:"patient_id"`
	EncounterID        uint64     `db:"encounter_id"`
	ProviderID         uint64     `db:"provider_id"`
	MedicationName     string     `db:"medication_name"`
	Dosage             string     `db:"dosage"`
	Frequency          string     `db:"frequency"`
	Duration           *string    `db:"duration"`
	Route              *string    `db:"route"`
	Quantity           *uint16    `db:"quantity"`
	Instructions       *string    `db:"instructions"`
	Status             Status     `db:"status"`
	DispensedAt        *time.Time `db:"dispensed_at"`
	DispensedBy        *uint64    `db:"dispensed_by"`
	CancellationReason *string    `db:"cancellation_reason"`
	CreatedBy          uint64     `db:"created_by"`
	CreatedAt          time.Time  `db:"created_at"`
	UpdatedAt          time.Time  `db:"updated_at"`
}
