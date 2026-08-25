package clinicalnotes

import (
	"context"
	"database/sql"
	"errors"

	"github.com/jmoiron/sqlx"

	apperrors "emr-backend/pkg/errors"
)

type Repository struct {
	db *sqlx.DB
}

func NewRepository(db *sqlx.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) Create(ctx context.Context, n *Note) (*Note, error) {
	noteType := n.NoteType
	if noteType == "" {
		noteType = "general"
	}

	res, err := r.db.ExecContext(ctx, `
		INSERT INTO clinical_notes (patient_id, encounter_id, note_type, content, created_by)
		VALUES (?, ?, ?, ?, ?)`,
		n.PatientID, n.EncounterID, noteType, n.Content, n.CreatedBy)
	if err != nil {
		return nil, apperrors.Database("failed to create clinical note", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new clinical note id", err)
	}
	return r.FindByID(ctx, uint64(id))
}

func (r *Repository) FindByID(ctx context.Context, id uint64) (*Note, error) {
	var n Note
	err := r.db.GetContext(ctx, &n, `SELECT * FROM clinical_notes WHERE id = ? LIMIT 1`, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("clinical note not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to find clinical note", err)
	}
	return &n, nil
}

func (r *Repository) ListByEncounter(ctx context.Context, encounterID uint64) ([]Note, error) {
	var list []Note
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM clinical_notes WHERE encounter_id = ? ORDER BY created_at`, encounterID)
	if err != nil {
		return nil, apperrors.Database("failed to list clinical notes", err)
	}
	return list, nil
}

func (r *Repository) ListByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Note, int64, error) {
	var total int64
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM clinical_notes WHERE patient_id = ?`, patientID); err != nil {
		return nil, 0, apperrors.Database("failed to count clinical notes", err)
	}

	var list []Note
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM clinical_notes WHERE patient_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
		patientID, limit, offset)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list clinical notes", err)
	}
	return list, total, nil
}

func (r *Repository) UpdateContent(ctx context.Context, id, actorID uint64, content string) error {
	res, err := r.db.ExecContext(ctx,
		`UPDATE clinical_notes SET content = ?, updated_by = ? WHERE id = ?`, content, actorID, id)
	if err != nil {
		return apperrors.Database("failed to update clinical note", err)
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return apperrors.NotFound("clinical note not found")
	}
	return nil
}
