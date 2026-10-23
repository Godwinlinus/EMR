package appointments

import (
	"context"
	"database/sql"
	"errors"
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

// hasConflict checks whether the given provider already has a non-cancelled
// appointment overlapping [start, end). Must be called with a transaction
// (tx) that also performs the insert — see conflictingRows for why the
// FOR UPDATE row lock is what actually prevents a race between two
// concurrent bookings for the same slot (spec section 39: concurrent
// appointment booking).
func conflictingRows(ctx context.Context, tx *sqlx.Tx, providerID uint64, start, end time.Time, excludeID uint64) (bool, error) {
	var ids []uint64
	err := tx.SelectContext(ctx, &ids, `
		SELECT id FROM appointments
		WHERE provider_id = ?
		  AND status NOT IN ('cancelled', 'no_show')
		  AND id != ?
		  AND scheduled_start < ? AND scheduled_end > ?
		FOR UPDATE`,
		providerID, excludeID, end, start)
	if err != nil {
		return false, apperrors.Database("failed to check appointment conflicts", err)
	}
	return len(ids) > 0, nil
}

// Create books the appointment inside a transaction: the conflict check and
// insert happen under the same row lock, so two receptionists booking the
// same provider/slot concurrently can't both succeed (InnoDB gap locks from
// the FOR UPDATE range scan block a concurrent insert into that range under
// MySQL's default REPEATABLE READ isolation).
func (r *Repository) Create(ctx context.Context, a *Appointment) (*Appointment, error) {
	tx, err := r.db.BeginTxx(ctx, nil)
	if err != nil {
		return nil, apperrors.Database("failed to start transaction", err)
	}
	defer tx.Rollback()

	conflict, err := conflictingRows(ctx, tx, a.ProviderID, a.ScheduledStart, a.ScheduledEnd, 0)
	if err != nil {
		return nil, err
	}
	if conflict {
		return nil, apperrors.Conflict("provider already has an appointment in this time slot")
	}

	res, err := tx.ExecContext(ctx, `
		INSERT INTO appointments (patient_id, provider_id, appointment_type, scheduled_start, scheduled_end, reason, created_by)
		VALUES (?, ?, ?, ?, ?, ?, ?)`,
		a.PatientID, a.ProviderID, a.AppointmentType, a.ScheduledStart, a.ScheduledEnd, a.Reason, a.CreatedBy)
	if err != nil {
		return nil, apperrors.Database("failed to create appointment", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new appointment id", err)
	}

	if err := tx.Commit(); err != nil {
		return nil, apperrors.Database("failed to commit appointment booking", err)
	}

	return r.FindByID(ctx, uint64(id))
}

func (r *Repository) FindByID(ctx context.Context, id uint64) (*Appointment, error) {
	var a Appointment
	err := r.db.GetContext(ctx, &a, `SELECT * FROM appointments WHERE id = ? LIMIT 1`, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("appointment not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to find appointment", err)
	}
	return &a, nil
}

func (r *Repository) ListByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Appointment, int64, error) {
	var total int64
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM appointments WHERE patient_id = ?`, patientID); err != nil {
		return nil, 0, apperrors.Database("failed to count appointments", err)
	}

	var list []Appointment
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM appointments WHERE patient_id = ? ORDER BY scheduled_start DESC LIMIT ? OFFSET ?`,
		patientID, limit, offset)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list appointments", err)
	}
	return list, total, nil
}

// ListAll powers the front-desk/dashboard view: every appointment across
// all patients and providers, optionally filtered by status.
func (r *Repository) ListAll(ctx context.Context, status *Status, limit, offset int) ([]Appointment, int64, error) {
	where := ""
	args := []interface{}{}
	if status != nil {
		where = `WHERE status = ?`
		args = append(args, *status)
	}

	var total int64
	countArgs := append([]interface{}{}, args...)
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM appointments `+where, countArgs...); err != nil {
		return nil, 0, apperrors.Database("failed to count appointments", err)
	}

	var list []Appointment
	listArgs := append(append([]interface{}{}, args...), limit, offset)
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM appointments `+where+` ORDER BY scheduled_start DESC LIMIT ? OFFSET ?`, listArgs...)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list appointments", err)
	}
	return list, total, nil
}

// ListByProvider powers the doctor-schedule / queue view for a single day.
func (r *Repository) ListByProvider(ctx context.Context, providerID uint64, day time.Time) ([]Appointment, error) {
	start := time.Date(day.Year(), day.Month(), day.Day(), 0, 0, 0, 0, day.Location())
	end := start.Add(24 * time.Hour)

	var list []Appointment
	err := r.db.SelectContext(ctx, &list, `
		SELECT * FROM appointments
		WHERE provider_id = ? AND scheduled_start >= ? AND scheduled_start < ?
		ORDER BY scheduled_start`, providerID, start, end)
	if err != nil {
		return nil, apperrors.Database("failed to list provider schedule", err)
	}
	return list, nil
}

func (r *Repository) SetStatus(ctx context.Context, id uint64, status Status) error {
	res, err := r.db.ExecContext(ctx,
		`UPDATE appointments SET status = ? WHERE id = ? AND status NOT IN ('cancelled', 'completed')`, status, id)
	if err != nil {
		return apperrors.Database("failed to update appointment status", err)
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return apperrors.NotFound("appointment not found or already in a final state")
	}
	return nil
}

func (r *Repository) Cancel(ctx context.Context, id, actorID uint64, reason string) error {
	res, err := r.db.ExecContext(ctx, `
		UPDATE appointments SET status = 'cancelled', cancelled_at = NOW(), cancelled_by = ?, cancellation_reason = ?
		WHERE id = ? AND status NOT IN ('cancelled', 'completed')`, actorID, reason, id)
	if err != nil {
		return apperrors.Database("failed to cancel appointment", err)
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return apperrors.NotFound("appointment not found or already in a final state")
	}
	return nil
}

// Reschedule re-checks the conflict window for the new time before moving
// the appointment, under the same transactional locking as Create.
func (r *Repository) Reschedule(ctx context.Context, id uint64, start, end time.Time) error {
	tx, err := r.db.BeginTxx(ctx, nil)
	if err != nil {
		return apperrors.Database("failed to start transaction", err)
	}
	defer tx.Rollback()

	var providerID uint64
	if err := tx.GetContext(ctx, &providerID, `SELECT provider_id FROM appointments WHERE id = ? FOR UPDATE`, id); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return apperrors.NotFound("appointment not found")
		}
		return apperrors.Database("failed to load appointment", err)
	}

	conflict, err := conflictingRows(ctx, tx, providerID, start, end, id)
	if err != nil {
		return err
	}
	if conflict {
		return apperrors.Conflict("provider already has an appointment in this time slot")
	}

	res, err := tx.ExecContext(ctx, `
		UPDATE appointments SET scheduled_start = ?, scheduled_end = ?
		WHERE id = ? AND status NOT IN ('cancelled', 'completed')`, start, end, id)
	if err != nil {
		return apperrors.Database("failed to reschedule appointment", err)
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return apperrors.NotFound("appointment not found or already in a final state")
	}

	return tx.Commit()
}
