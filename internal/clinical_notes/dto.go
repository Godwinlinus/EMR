package clinicalnotes

import "time"

type CreateInput struct {
	PatientID   uint64 `json:"patient_id" validate:"required"`
	EncounterID uint64 `json:"encounter_id" validate:"required"`
	NoteType    string `json:"note_type" validate:"omitempty,max=50"`
	Content     string `json:"content" validate:"required,min=1"`
}

type UpdateInput struct {
	Content string `json:"content" validate:"required,min=1"`
}

type Response struct {
	ID          uint64    `json:"id"`
	PatientID   uint64    `json:"patient_id"`
	EncounterID uint64    `json:"encounter_id"`
	NoteType    string    `json:"note_type"`
	Content     string    `json:"content"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

func ToResponse(n *Note) Response {
	return Response{
		ID: n.ID, PatientID: n.PatientID, EncounterID: n.EncounterID,
		NoteType: n.NoteType, Content: n.Content,
		CreatedAt: n.CreatedAt, UpdatedAt: n.UpdatedAt,
	}
}
