package pharmacy

import "time"

type CreateInput struct {
	PatientID      uint64 `json:"patient_id" validate:"required"`
	EncounterID    uint64 `json:"encounter_id" validate:"required"`
	ProviderID     uint64 `json:"provider_id" validate:"required"`
	MedicationName string `json:"medication_name" validate:"required,max=255"`
	Dosage         string `json:"dosage" validate:"required,max=100"`
	Frequency      string `json:"frequency" validate:"required,max=100"`
	Duration       string `json:"duration" validate:"omitempty,max=100"`
	Route          string `json:"route" validate:"omitempty,max=50"`
	Quantity       uint16 `json:"quantity" validate:"omitempty"`
	Instructions   string `json:"instructions" validate:"omitempty"`
}

type CancelInput struct {
	Reason string `json:"reason" validate:"required,min=3,max=255"`
}

type Response struct {
	ID                 uint64     `json:"id"`
	PatientID          uint64     `json:"patient_id"`
	EncounterID        uint64     `json:"encounter_id"`
	ProviderID         uint64     `json:"provider_id"`
	MedicationName     string     `json:"medication_name"`
	Dosage             string     `json:"dosage"`
	Frequency          string     `json:"frequency"`
	Duration           *string    `json:"duration"`
	Route              *string    `json:"route"`
	Quantity           *uint16    `json:"quantity"`
	Instructions       *string    `json:"instructions"`
	Status             Status     `json:"status"`
	DispensedAt        *time.Time `json:"dispensed_at"`
	DispensedBy        *uint64    `json:"dispensed_by"`
	CancellationReason *string    `json:"cancellation_reason"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

func ToResponse(p *Prescription) Response {
	return Response{
		ID: p.ID, PatientID: p.PatientID, EncounterID: p.EncounterID, ProviderID: p.ProviderID,
		MedicationName: p.MedicationName, Dosage: p.Dosage, Frequency: p.Frequency,
		Duration: p.Duration, Route: p.Route, Quantity: p.Quantity, Instructions: p.Instructions,
		Status: p.Status, DispensedAt: p.DispensedAt, DispensedBy: p.DispensedBy,
		CancellationReason: p.CancellationReason, CreatedAt: p.CreatedAt, UpdatedAt: p.UpdatedAt,
	}
}
