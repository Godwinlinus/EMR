package encounters

import "time"

type CreateInput struct {
	PatientID      uint64 `json:"patient_id" validate:"required"`
	ProviderID     uint64 `json:"provider_id" validate:"required"`
	EncounterType  string `json:"encounter_type" validate:"required,max=50"`
	ChiefComplaint string `json:"chief_complaint" validate:"omitempty,max=500"`
}

type UpdateInput struct {
	Status         string `json:"status" validate:"omitempty,oneof=in_progress completed cancelled"`
	ChiefComplaint string `json:"chief_complaint" validate:"omitempty,max=500"`
	Notes          string `json:"notes" validate:"omitempty"`
}

type Response struct {
	ID             uint64     `json:"id"`
	PatientID      uint64     `json:"patient_id"`
	ProviderID     uint64     `json:"provider_id"`
	EncounterType  string     `json:"encounter_type"`
	Status         Status     `json:"status"`
	ChiefComplaint *string    `json:"chief_complaint"`
	StartTime      time.Time  `json:"start_time"`
	EndTime        *time.Time `json:"end_time"`
	Notes          *string    `json:"notes"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

func ToResponse(e *Encounter) Response {
	return Response{
		ID: e.ID, PatientID: e.PatientID, ProviderID: e.ProviderID,
		EncounterType: e.EncounterType, Status: e.Status, ChiefComplaint: e.ChiefComplaint,
		StartTime: e.StartTime, EndTime: e.EndTime, Notes: e.Notes,
		CreatedAt: e.CreatedAt, UpdatedAt: e.UpdatedAt,
	}
}
