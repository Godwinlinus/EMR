package patients

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"

	"github.com/jmoiron/sqlx"

	apperrors "emr-backend/pkg/errors"
)

type Repository struct {
	db *sqlx.DB
}

func NewRepository(db *sqlx.DB) *Repository {
	return &Repository{db: db}
}

// FindDuplicates looks for existing active patients that plausibly match
// the same person: same first+last name and date of birth, or same phone
// number. This is the "configurable matching rule" from spec section 12 —
// simple on purpose, easy to extend once the client specifies stricter
// rules (e.g. NIN match).
func (r *Repository) FindDuplicates(ctx context.Context, firstName, lastName, dob, phone string) ([]DuplicateCandidate, error) {
	query := `
		SELECT id, patient_number, first_name, last_name, date_of_birth, phone
		FROM patients
		WHERE status = 'active' AND (
			(LOWER(first_name) = LOWER(?) AND LOWER(last_name) = LOWER(?) AND date_of_birth = ?)`
	args := []interface{}{firstName, lastName, dob}

	if phone != "" {
		query += ` OR phone = ?`
		args = append(args, phone)
	}
	query += `) LIMIT 10`

	var rows []struct {
		ID            uint64    `db:"id"`
		PatientNumber string    `db:"patient_number"`
		FirstName     string    `db:"first_name"`
		LastName      string    `db:"last_name"`
		DateOfBirth   time.Time `db:"date_of_birth"`
		Phone         *string   `db:"phone"`
	}
	if err := r.db.SelectContext(ctx, &rows, query, args...); err != nil {
		return nil, apperrors.Database("failed to check for duplicate patients", err)
	}

	candidates := make([]DuplicateCandidate, 0, len(rows))
	for _, row := range rows {
		candidates = append(candidates, DuplicateCandidate{
			ID:            row.ID,
			PatientNumber: row.PatientNumber,
			FirstName:     row.FirstName,
			LastName:      row.LastName,
			DateOfBirth:   row.DateOfBirth.Format("2006-01-02"),
			Phone:         row.Phone,
		})
	}
	return candidates, nil
}

// Create registers the patient inside a single transaction: mint the next
// patient number for the current year, insert the patient row, insert any
// identifiers. All-or-nothing, per spec section 27 (patient registration
// must be transactional).
func (r *Repository) Create(ctx context.Context, p *Patient, identifiers []IdentifierInput) (*Patient, error) {
	tx, err := r.db.BeginTxx(ctx, nil)
	if err != nil {
		return nil, apperrors.Database("failed to start transaction", err)
	}
	defer tx.Rollback()

	patientNumber, err := nextPatientNumber(ctx, tx, p.CreatedBy)
	if err != nil {
		return nil, err
	}
	p.PatientNumber = patientNumber

	res, err := tx.ExecContext(ctx, `
		INSERT INTO patients (
			patient_number, first_name, middle_name, last_name, date_of_birth, gender,
			phone, email, address_line, state, lga, blood_group, genotype, marital_status, occupation,
			emergency_contact_name, emergency_contact_relationship, emergency_contact_phone,
			next_of_kin_name, next_of_kin_relationship, next_of_kin_phone,
			hmo_provider, hmo_number, created_by
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		p.PatientNumber, p.FirstName, p.MiddleName, p.LastName, p.DateOfBirth, p.Gender,
		p.Phone, p.Email, p.AddressLine, p.State, p.LGA, p.BloodGroup, p.Genotype, p.MaritalStatus, p.Occupation,
		p.EmergencyContactName, p.EmergencyContactRelationship, p.EmergencyContactPhone,
		p.NextOfKinName, p.NextOfKinRelationship, p.NextOfKinPhone,
		p.HMOProvider, p.HMONumber, p.CreatedBy,
	)
	if err != nil {
		return nil, apperrors.Database("failed to create patient", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new patient id", err)
	}

	for _, ident := range identifiers {
		if _, err := tx.ExecContext(ctx,
			`INSERT INTO patient_identifiers (patient_id, identifier_type, identifier_value) VALUES (?, ?, ?)`,
			id, ident.Type, ident.Value); err != nil {
			return nil, apperrors.Database("failed to save patient identifier", err)
		}
	}

	if err := tx.Commit(); err != nil {
		return nil, apperrors.Database("failed to commit patient registration", err)
	}

	return r.FindByID(ctx, uint64(id))
}

// nextPatientNumber locks the current year's sequence row for the duration
// of the caller's transaction (via the UPDATE), so concurrent registrations
// serialize instead of racing to the same number.
func nextPatientNumber(ctx context.Context, tx *sqlx.Tx, _ uint64) (string, error) {
	year := time.Now().Year()

	if _, err := tx.ExecContext(ctx, `
		INSERT INTO patient_number_sequences (year, sequence_value) VALUES (?, 1)
		ON DUPLICATE KEY UPDATE sequence_value = sequence_value + 1`, year); err != nil {
		return "", apperrors.Database("failed to reserve patient number", err)
	}

	var lastValue uint64
	if err := tx.GetContext(ctx, &lastValue,
		`SELECT sequence_value FROM patient_number_sequences WHERE year = ?`, year); err != nil {
		return "", apperrors.Database("failed to read patient number sequence", err)
	}

	return fmt.Sprintf("EMR-%d-%06d", year, lastValue), nil
}

func (r *Repository) FindByID(ctx context.Context, id uint64) (*Patient, error) {
	var p Patient
	err := r.db.GetContext(ctx, &p, `SELECT * FROM patients WHERE id = ? LIMIT 1`, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("patient not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to find patient", err)
	}
	return &p, nil
}

func (r *Repository) Identifiers(ctx context.Context, patientID uint64) ([]Identifier, error) {
	var list []Identifier
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM patient_identifiers WHERE patient_id = ? ORDER BY id`, patientID)
	if err != nil {
		return nil, apperrors.Database("failed to load patient identifiers", err)
	}
	return list, nil
}

// Search matches against patient number, name, and phone. Archived patients
// are excluded unless includeArchived is true — front-desk search should
// default to active patients only.
func (r *Repository) Search(ctx context.Context, query string, includeArchived bool, limit, offset int) ([]Patient, int64, error) {
	where := `WHERE 1=1`
	args := []interface{}{}

	if !includeArchived {
		where += ` AND status = 'active'`
	}
	if query != "" {
		where += ` AND (patient_number LIKE ? OR first_name LIKE ? OR last_name LIKE ? OR phone LIKE ?)`
		like := "%" + query + "%"
		args = append(args, like, like, like, like)
	}

	var total int64
	countArgs := append([]interface{}{}, args...)
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM patients `+where, countArgs...); err != nil {
		return nil, 0, apperrors.Database("failed to count patients", err)
	}

	var list []Patient
	listArgs := append(append([]interface{}{}, args...), limit, offset)
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM patients `+where+` ORDER BY created_at DESC LIMIT ? OFFSET ?`, listArgs...)
	if err != nil {
		return nil, 0, apperrors.Database("failed to search patients", err)
	}

	return list, total, nil
}

func (r *Repository) Update(ctx context.Context, id uint64, p *Patient, actorID uint64) error {
	res, err := r.db.ExecContext(ctx, `
		UPDATE patients SET
			phone = ?, email = ?, address_line = ?, state = ?, lga = ?,
			blood_group = ?, genotype = ?, marital_status = ?, occupation = ?,
			emergency_contact_name = ?, emergency_contact_relationship = ?, emergency_contact_phone = ?,
			next_of_kin_name = ?, next_of_kin_relationship = ?, next_of_kin_phone = ?,
			hmo_provider = ?, hmo_number = ?, updated_by = ?
		WHERE id = ? AND status = 'active'`,
		p.Phone, p.Email, p.AddressLine, p.State, p.LGA,
		p.BloodGroup, p.Genotype, p.MaritalStatus, p.Occupation,
		p.EmergencyContactName, p.EmergencyContactRelationship, p.EmergencyContactPhone,
		p.NextOfKinName, p.NextOfKinRelationship, p.NextOfKinPhone,
		p.HMOProvider, p.HMONumber, actorID,
		id,
	)
	if err != nil {
		return apperrors.Database("failed to update patient", err)
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return apperrors.NotFound("patient not found or already archived")
	}
	return nil
}

func (r *Repository) Archive(ctx context.Context, id, actorID uint64, reason string) error {
	res, err := r.db.ExecContext(ctx, `
		UPDATE patients SET status = 'archived', archived_at = NOW(), archived_by = ?, archived_reason = ?
		WHERE id = ? AND status = 'active'`, actorID, reason, id)
	if err != nil {
		return apperrors.Database("failed to archive patient", err)
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return apperrors.NotFound("patient not found or already archived")
	}
	return nil
}
