package encounters

import "time"

type Status string

const (
	StatusInProgress Status = "in_progress"
	StatusCompleted  Status = "completed"
	StatusCancelled  Status = "cancelled"
)

type Encounter struct {
	ID             uint64     `db:"id"`
	PatientID      uint64     `db:"patient_id"`
	ProviderID     uint64     `db:"provider_id"`
	EncounterType  string     `db:"encounter_type"`
	Status         Status     `db:"status"`
	ChiefComplaint *string    `db:"chief_complaint"`
	StartTime      time.Time  `db:"start_time"`
	EndTime        *time.Time `db:"end_time"`
	Notes          *string    `db:"notes"`
	CreatedBy      uint64     `db:"created_by"`
	CreatedAt      time.Time  `db:"created_at"`
	UpdatedAt      time.Time  `db:"updated_at"`
}
