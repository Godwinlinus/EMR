package appointments

import "time"

type CreateInput struct {
	PatientID       uint64 `json:"patient_id" validate:"required"`
	ProviderID      uint64 `json:"provider_id" validate:"required"`
	AppointmentType string `json:"appointment_type" validate:"required,max=50"`
	ScheduledStart  string `json:"scheduled_start" validate:"required"` // RFC3339
	ScheduledEnd    string `json:"scheduled_end" validate:"required"`   // RFC3339
	Reason          string `json:"reason" validate:"omitempty,max=500"`
}

type RescheduleInput struct {
	ScheduledStart string `json:"scheduled_start" validate:"required"`
	ScheduledEnd   string `json:"scheduled_end" validate:"required"`
}

type StatusInput struct {
	Status Status `json:"status" validate:"required,oneof=checked_in in_progress completed no_show"`
}

type CancelInput struct {
	Reason string `json:"reason" validate:"required,min=3,max=255"`
}

type Response struct {
	ID                 uint64    `json:"id"`
	PatientID          uint64    `json:"patient_id"`
	ProviderID         uint64    `json:"provider_id"`
	AppointmentType    string    `json:"appointment_type"`
	ScheduledStart     time.Time `json:"scheduled_start"`
	ScheduledEnd       time.Time `json:"scheduled_end"`
	Status             Status    `json:"status"`
	Reason             *string   `json:"reason"`
	Notes              *string   `json:"notes"`
	CancellationReason *string   `json:"cancellation_reason"`
	CreatedAt          time.Time `json:"created_at"`
}

func ToResponse(a *Appointment) Response {
	return Response{
		ID: a.ID, PatientID: a.PatientID, ProviderID: a.ProviderID,
		AppointmentType: a.AppointmentType, ScheduledStart: a.ScheduledStart, ScheduledEnd: a.ScheduledEnd,
		Status: a.Status, Reason: a.Reason, Notes: a.Notes, CancellationReason: a.CancellationReason,
		CreatedAt: a.CreatedAt,
	}
}
