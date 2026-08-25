package allergies

import "time"

type Status string

const (
	StatusActive   Status = "active"
	StatusArchived Status = "archived"
)

type Severity string

const (
	SeverityMild     Severity = "mild"
	SeverityModerate Severity = "moderate"
	SeveritySevere   Severity = "severe"
)

type Allergy struct {
	ID             uint64     `db:"id"`
	PatientID      uint64     `db:"patient_id"`
	Allergen       string     `db:"allergen"`
	Reaction       *string    `db:"reaction"`
	Severity       *Severity  `db:"severity"`
	Notes          *string    `db:"notes"`
	Status         Status     `db:"status"`
	ArchivedAt     *time.Time `db:"archived_at"`
	ArchivedBy     *uint64    `db:"archived_by"`
	ArchivedReason *string    `db:"archived_reason"`
	CreatedBy      uint64     `db:"created_by"`
	UpdatedBy      *uint64    `db:"updated_by"`
	CreatedAt      time.Time  `db:"created_at"`
	UpdatedAt      time.Time  `db:"updated_at"`
}
