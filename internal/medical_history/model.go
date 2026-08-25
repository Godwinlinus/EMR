package medicalhistory

import "time"

type Status string

const (
	StatusActive   Status = "active"
	StatusResolved Status = "resolved"
	StatusArchived Status = "archived"
)

type Entry struct {
	ID             uint64     `db:"id"`
	PatientID      uint64     `db:"patient_id"`
	ConditionName  string     `db:"condition_name"`
	Notes          *string    `db:"notes"`
	DiagnosedDate  *time.Time `db:"diagnosed_date"`
	Status         Status     `db:"status"`
	ArchivedAt     *time.Time `db:"archived_at"`
	ArchivedBy     *uint64    `db:"archived_by"`
	ArchivedReason *string    `db:"archived_reason"`
	CreatedBy      uint64     `db:"created_by"`
	UpdatedBy      *uint64    `db:"updated_by"`
	CreatedAt      time.Time  `db:"created_at"`
	UpdatedAt      time.Time  `db:"updated_at"`
}
