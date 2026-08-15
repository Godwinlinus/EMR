package appointments

import "time"

type Status string

const (
	StatusScheduled  Status = "scheduled"
	StatusCheckedIn  Status = "checked_in"
	StatusInProgress Status = "in_progress"
	StatusCompleted  Status = "completed"
	StatusCancelled  Status = "cancelled"
	StatusNoShow     Status = "no_show"
)

type Appointment struct {
	ID                 uint64     `db:"id"`
	PatientID          uint64     `db:"patient_id"`
	ProviderID         uint64     `db:"provider_id"`
	AppointmentType    string     `db:"appointment_type"`
	ScheduledStart     time.Time  `db:"scheduled_start"`
	ScheduledEnd       time.Time  `db:"scheduled_end"`
	Status             Status     `db:"status"`
	Reason             *string    `db:"reason"`
	Notes              *string    `db:"notes"`
	CancelledAt        *time.Time `db:"cancelled_at"`
	CancelledBy        *uint64    `db:"cancelled_by"`
	CancellationReason *string    `db:"cancellation_reason"`
	CreatedBy          uint64     `db:"created_by"`
	CreatedAt          time.Time  `db:"created_at"`
	UpdatedAt          time.Time  `db:"updated_at"`
}
