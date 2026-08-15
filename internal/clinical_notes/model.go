package clinicalnotes

import "time"

type Note struct {
	ID          uint64    `db:"id"`
	PatientID   uint64    `db:"patient_id"`
	EncounterID uint64    `db:"encounter_id"`
	NoteType    string    `db:"note_type"`
	Content     string    `db:"content"`
	CreatedBy   uint64    `db:"created_by"`
	UpdatedBy   *uint64   `db:"updated_by"`
	CreatedAt   time.Time `db:"created_at"`
	UpdatedAt   time.Time `db:"updated_at"`
}
