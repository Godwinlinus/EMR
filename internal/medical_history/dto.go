package medicalhistory

import "time"

type CreateInput struct {
	PatientID     uint64 `json:"patient_id" validate:"required"`
	ConditionName string `json:"condition_name" validate:"required,max=255"`
	Notes         string `json:"notes" validate:"omitempty"`
	DiagnosedDate string `json:"diagnosed_date" validate:"omitempty"` // YYYY-MM-DD
}

type StatusInput struct {
	Status Status `json:"status" validate:"required,oneof=resolved archived"`
	Reason string `json:"reason" validate:"omitempty,max=255"`
}

type Response struct {
	ID            uint64    `json:"id"`
	PatientID     uint64    `json:"patient_id"`
	ConditionName string    `json:"condition_name"`
	Notes         *string   `json:"notes"`
	DiagnosedDate *string   `json:"diagnosed_date"`
	Status        Status    `json:"status"`
	CreatedAt     time.Time `json:"created_at"`
}

func ToResponse(e *Entry) Response {
	var dob *string
	if e.DiagnosedDate != nil {
		s := e.DiagnosedDate.Format("2006-01-02")
		dob = &s
	}
	return Response{
		ID: e.ID, PatientID: e.PatientID, ConditionName: e.ConditionName,
		Notes: e.Notes, DiagnosedDate: dob, Status: e.Status, CreatedAt: e.CreatedAt,
	}
}
