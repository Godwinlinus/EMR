package admissions

import "time"

type CreateBedInput struct {
	WardName  string `json:"ward_name" validate:"required,max=100"`
	BedNumber string `json:"bed_number" validate:"required,max=20"`
}

type CreateInput struct {
	PatientID       uint64 `json:"patient_id" validate:"required"`
	BedID           uint64 `json:"bed_id" validate:"required"`
	ProviderID      uint64 `json:"provider_id" validate:"required"`
	AdmissionReason string `json:"admission_reason" validate:"omitempty,max=500"`
}

type TransferInput struct {
	BedID uint64 `json:"bed_id" validate:"required"`
}

type DischargeInput struct {
	DischargeSummary string `json:"discharge_summary" validate:"omitempty"`
}

type BedResponse struct {
	ID        uint64    `json:"id"`
	WardName  string    `json:"ward_name"`
	BedNumber string    `json:"bed_number"`
	Status    BedStatus `json:"status"`
}

func ToBedResponse(b *Bed) BedResponse {
	return BedResponse{ID: b.ID, WardName: b.WardName, BedNumber: b.BedNumber, Status: b.Status}
}

type Response struct {
	ID               uint64          `json:"id"`
	PatientID        uint64          `json:"patient_id"`
	BedID            uint64          `json:"bed_id"`
	ProviderID       uint64          `json:"provider_id"`
	AdmissionReason  *string         `json:"admission_reason"`
	Status           AdmissionStatus `json:"status"`
	AdmittedAt       time.Time       `json:"admitted_at"`
	DischargedAt     *time.Time      `json:"discharged_at"`
	DischargeSummary *string         `json:"discharge_summary"`
	DischargedBy     *uint64         `json:"discharged_by"`
	CreatedAt        time.Time       `json:"created_at"`
	UpdatedAt        time.Time       `json:"updated_at"`
}

func ToResponse(a *Admission) Response {
	return Response{
		ID: a.ID, PatientID: a.PatientID, BedID: a.BedID, ProviderID: a.ProviderID,
		AdmissionReason: a.AdmissionReason, Status: a.Status, AdmittedAt: a.AdmittedAt,
		DischargedAt: a.DischargedAt, DischargeSummary: a.DischargeSummary, DischargedBy: a.DischargedBy,
		CreatedAt: a.CreatedAt, UpdatedAt: a.UpdatedAt,
	}
}
