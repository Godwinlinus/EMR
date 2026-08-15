package allergies

import "time"

type CreateInput struct {
	PatientID uint64 `json:"patient_id" validate:"required"`
	Allergen  string `json:"allergen" validate:"required,max=255"`
	Reaction  string `json:"reaction" validate:"omitempty,max=255"`
	Severity  string `json:"severity" validate:"omitempty,oneof=mild moderate severe"`
	Notes     string `json:"notes" validate:"omitempty"`
}

type ArchiveInput struct {
	Reason string `json:"reason" validate:"required,min=3,max=255"`
}

type Response struct {
	ID        uint64    `json:"id"`
	PatientID uint64    `json:"patient_id"`
	Allergen  string    `json:"allergen"`
	Reaction  *string   `json:"reaction"`
	Severity  *Severity `json:"severity"`
	Notes     *string   `json:"notes"`
	Status    Status    `json:"status"`
	CreatedAt time.Time `json:"created_at"`
}

func ToResponse(a *Allergy) Response {
	return Response{
		ID: a.ID, PatientID: a.PatientID, Allergen: a.Allergen,
		Reaction: a.Reaction, Severity: a.Severity, Notes: a.Notes,
		Status: a.Status, CreatedAt: a.CreatedAt,
	}
}
