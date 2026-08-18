package admissions

import (
	"context"
	"database/sql"
	"errors"
	"strings"

	"github.com/jmoiron/sqlx"

	apperrors "emr-backend/pkg/errors"
)

type Repository struct {
	db *sqlx.DB
}

func NewRepository(db *sqlx.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) CreateBed(ctx context.Context, b *Bed) (*Bed, error) {
	res, err := r.db.ExecContext(ctx, `
		INSERT INTO beds (ward_name, bed_number) VALUES (?, ?)`, b.WardName, b.BedNumber)
	if err != nil {
		if isDuplicateKeyErr(err) {
			return nil, apperrors.Conflict("this ward already has a bed with that number")
		}
		return nil, apperrors.Database("failed to create bed", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new bed id", err)
	}

	var bed Bed
	if err := r.db.GetContext(ctx, &bed, `SELECT * FROM beds WHERE id = ?`, id); err != nil {
		return nil, apperrors.Database("failed to load new bed", err)
	}
	return &bed, nil
}

func isDuplicateKeyErr(err error) bool {
	return err != nil && strings.Contains(err.Error(), "Duplicate entry")
}

func (r *Repository) ListBeds(ctx context.Context, status *BedStatus) ([]Bed, error) {
	query := `SELECT * FROM beds`
	args := []interface{}{}
	if status != nil {
		query += ` WHERE status = ?`
		args = append(args, *status)
	}
	query += ` ORDER BY ward_name, bed_number`

	var list []Bed
	if err := r.db.SelectContext(ctx, &list, query, args...); err != nil {
		return nil, apperrors.Database("failed to list beds", err)
	}
	return list, nil
}

// Create admits the patient inside a transaction: the bed's availability
// check and the insert happen under the same row lock, so two receptionists
// admitting different patients to the same bed concurrently can't both
// succeed — same FOR UPDATE approach as appointments' conflict check.
func (r *Repository) Create(ctx context.Context, a *Admission) (*Admission, error) {
	tx, err := r.db.BeginTxx(ctx, nil)
	if err != nil {
		return nil, apperrors.Database("failed to start transaction", err)
	}
	defer tx.Rollback()

	var bedStatus BedStatus
	err = tx.GetContext(ctx, &bedStatus, `SELECT status FROM beds WHERE id = ? FOR UPDATE`, a.BedID)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("bed not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to load bed", err)
	}
	if bedStatus != BedAvailable {
		return nil, apperrors.Conflict("bed is not available")
	}

	res, err := tx.ExecContext(ctx, `
		INSERT INTO admissions (patient_id, bed_id, provider_id, admission_reason, created_by)
		VALUES (?, ?, ?, ?, ?)`,
		a.PatientID, a.BedID, a.ProviderID, a.AdmissionReason, a.CreatedBy)
	if err != nil {
		return nil, apperrors.Database("failed to create admission", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new admission id", err)
	}

	if _, err := tx.ExecContext(ctx, `UPDATE beds SET status = 'occupied' WHERE id = ?`, a.BedID); err != nil {
		return nil, apperrors.Database("failed to occupy bed", err)
	}

	if err := tx.Commit(); err != nil {
		return nil, apperrors.Database("failed to commit admission", err)
	}

	return r.FindByID(ctx, uint64(id))
}

func (r *Repository) FindByID(ctx context.Context, id uint64) (*Admission, error) {
	var a Admission
	err := r.db.GetContext(ctx, &a, `SELECT * FROM admissions WHERE id = ? LIMIT 1`, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("admission not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to find admission", err)
	}
	return &a, nil
}

func (r *Repository) ListByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Admission, int64, error) {
	var total int64
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM admissions WHERE patient_id = ?`, patientID); err != nil {
		return nil, 0, apperrors.Database("failed to count admissions", err)
	}

	var list []Admission
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM admissions WHERE patient_id = ? ORDER BY admitted_at DESC LIMIT ? OFFSET ?`,
		patientID, limit, offset)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list admissions", err)
	}
	return list, total, nil
}

// ListByStatus powers the ward census view — every admission currently in
// the given status, unpaginated, same shape as appointments' per-day
// provider schedule.
func (r *Repository) ListByStatus(ctx context.Context, status AdmissionStatus) ([]Admission, error) {
	var list []Admission
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM admissions WHERE status = ? ORDER BY admitted_at`, status)
	if err != nil {
		return nil, apperrors.Database("failed to list admissions", err)
	}
	return list, nil
}

// Transfer moves an admitted patient to a different bed inside a
// transaction. Both beds are locked in ascending-id order (regardless of
// which is "old" and which is "new") so two concurrent transfers can never
// deadlock against each other.
func (r *Repository) Transfer(ctx context.Context, id, newBedID uint64) (*Admission, error) {
	tx, err := r.db.BeginTxx(ctx, nil)
	if err != nil {
		return nil, apperrors.Database("failed to start transaction", err)
	}
	defer tx.Rollback()

	var adm Admission
	err = tx.GetContext(ctx, &adm, `SELECT * FROM admissions WHERE id = ? FOR UPDATE`, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("admission not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to load admission", err)
	}
	if adm.Status != StatusAdmitted {
		return nil, apperrors.Conflict("admission is not active")
	}
	if adm.BedID == newBedID {
		return nil, apperrors.Validation("validation failed", map[string]string{"bed_id": "patient is already in this bed"})
	}

	oldBedID := adm.BedID
	first, second := oldBedID, newBedID
	if second < first {
		first, second = second, first
	}

	type bedRow struct {
		ID     uint64    `db:"id"`
		Status BedStatus `db:"status"`
	}
	var beds []bedRow
	err = tx.SelectContext(ctx, &beds, `SELECT id, status FROM beds WHERE id IN (?, ?) ORDER BY id FOR UPDATE`, first, second)
	if err != nil {
		return nil, apperrors.Database("failed to load beds", err)
	}
	statusByID := make(map[uint64]BedStatus, len(beds))
	for _, b := range beds {
		statusByID[b.ID] = b.Status
	}
	if _, ok := statusByID[newBedID]; !ok {
		return nil, apperrors.NotFound("bed not found")
	}
	if statusByID[newBedID] != BedAvailable {
		return nil, apperrors.Conflict("bed is not available")
	}

	if _, err := tx.ExecContext(ctx, `UPDATE admissions SET bed_id = ? WHERE id = ?`, newBedID, id); err != nil {
		return nil, apperrors.Database("failed to transfer admission", err)
	}
	if _, err := tx.ExecContext(ctx, `UPDATE beds SET status = 'available' WHERE id = ?`, oldBedID); err != nil {
		return nil, apperrors.Database("failed to free old bed", err)
	}
	if _, err := tx.ExecContext(ctx, `UPDATE beds SET status = 'occupied' WHERE id = ?`, newBedID); err != nil {
		return nil, apperrors.Database("failed to occupy new bed", err)
	}

	if err := tx.Commit(); err != nil {
		return nil, apperrors.Database("failed to commit transfer", err)
	}

	return r.FindByID(ctx, id)
}

// Discharge closes out the admission and frees its bed inside a transaction.
func (r *Repository) Discharge(ctx context.Context, id, actorID uint64, summary *string) (*Admission, error) {
	tx, err := r.db.BeginTxx(ctx, nil)
	if err != nil {
		return nil, apperrors.Database("failed to start transaction", err)
	}
	defer tx.Rollback()

	var adm Admission
	err = tx.GetContext(ctx, &adm, `SELECT * FROM admissions WHERE id = ? FOR UPDATE`, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("admission not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to load admission", err)
	}
	if adm.Status != StatusAdmitted {
		return nil, apperrors.Conflict("admission is not active")
	}

	if _, err := tx.ExecContext(ctx, `
		UPDATE admissions SET status = 'discharged', discharged_at = NOW(), discharged_by = ?, discharge_summary = ?
		WHERE id = ?`, actorID, summary, id); err != nil {
		return nil, apperrors.Database("failed to discharge admission", err)
	}
	if _, err := tx.ExecContext(ctx, `UPDATE beds SET status = 'available' WHERE id = ?`, adm.BedID); err != nil {
		return nil, apperrors.Database("failed to free bed", err)
	}

	if err := tx.Commit(); err != nil {
		return nil, apperrors.Database("failed to commit discharge", err)
	}

	return r.FindByID(ctx, id)
}
