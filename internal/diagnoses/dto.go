package diagnoses

import "time"

type CreateInput struct {
	PatientID     uint64 `json:"patient_id" validate:"required"`
	EncounterID   uint64 `json:"encounter_id" validate:"required"`
	ProviderID    uint64 `json:"provider_id" validate:"required"`
	DiagnosisType string `json:"diagnosis_type" validate:"required,oneof=primary secondary"`
	Code          string `json:"code" validate:"omitempty,max=20"`
	Description   string `json:"description" validate:"required,max=500"`
	Notes         string `json:"notes" validate:"omitempty"`
}

type Response struct {
	ID            uint64    `json:"id"`
	PatientID     uint64    `json:"patient_id"`
	EncounterID   uint64    `json:"encounter_id"`
	ProviderID    uint64    `json:"provider_id"`
	DiagnosisType Type      `json:"diagnosis_type"`
	Code          *string   `json:"code"`
	Description   string    `json:"description"`
	Notes         *string   `json:"notes"`
	CreatedAt     time.Time `json:"created_at"`
}

func ToResponse(d *Diagnosis) Response {
	return Response{
		ID: d.ID, PatientID: d.PatientID, EncounterID: d.EncounterID, ProviderID: d.ProviderID,
		DiagnosisType: d.DiagnosisType, Code: d.Code, Description: d.Description, Notes: d.Notes,
		CreatedAt: d.CreatedAt,
	}
}
