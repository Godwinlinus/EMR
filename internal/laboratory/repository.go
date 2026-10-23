package laboratory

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

func (r *Repository) CreateOrder(ctx context.Context, o *Order) (*Order, error) {
	res, err := r.db.ExecContext(ctx, `
		INSERT INTO lab_orders (patient_id, encounter_id, provider_id, test_name, test_code, priority, notes, created_by)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
		o.PatientID, o.EncounterID, o.ProviderID, o.TestName, o.TestCode, o.Priority, o.Notes, o.CreatedBy)
	if err != nil {
		return nil, apperrors.Database("failed to create lab order", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new lab order id", err)
	}
	return r.FindOrderByID(ctx, uint64(id))
}

func (r *Repository) FindOrderByID(ctx context.Context, id uint64) (*Order, error) {
	var o Order
	err := r.db.GetContext(ctx, &o, `SELECT * FROM lab_orders WHERE id = ? LIMIT 1`, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("lab order not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to find lab order", err)
	}
	return &o, nil
}

func (r *Repository) ListOrdersByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Order, int64, error) {
	var total int64
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM lab_orders WHERE patient_id = ?`, patientID); err != nil {
		return nil, 0, apperrors.Database("failed to count lab orders", err)
	}

	var list []Order
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM lab_orders WHERE patient_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
		patientID, limit, offset)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list lab orders", err)
	}
	return list, total, nil
}

// ListOrders powers the lab dashboard: every order across all patients,
// optionally filtered by status, for the lab tech's worklist.
func (r *Repository) ListOrders(ctx context.Context, status *OrderStatus, limit, offset int) ([]Order, int64, error) {
	where := ""
	args := []interface{}{}
	if status != nil {
		where = `WHERE status = ?`
		args = append(args, *status)
	}

	var total int64
	countArgs := append([]interface{}{}, args...)
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM lab_orders `+where, countArgs...); err != nil {
		return nil, 0, apperrors.Database("failed to count lab orders", err)
	}

	var list []Order
	listArgs := append(append([]interface{}{}, args...), limit, offset)
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM lab_orders `+where+` ORDER BY created_at DESC LIMIT ? OFFSET ?`, listArgs...)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list lab orders", err)
	}
	return list, total, nil
}

func (r *Repository) ListOrdersByEncounter(ctx context.Context, encounterID uint64) ([]Order, error) {
	var list []Order
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM lab_orders WHERE encounter_id = ? ORDER BY created_at DESC`, encounterID)
	if err != nil {
		return nil, apperrors.Database("failed to list lab orders", err)
	}
	return list, nil
}

// SetStatus moves between non-final states or into cancelled — completed
// is only reached via CreateResult, so every completed order has a result.
func (r *Repository) SetStatus(ctx context.Context, id uint64, status OrderStatus, reason *string) error {
	var res sql.Result
	var err error
	if status == OrderStatusCancelled {
		res, err = r.db.ExecContext(ctx, `
			UPDATE lab_orders SET status = ?, cancellation_reason = ?
			WHERE id = ? AND status NOT IN ('completed', 'cancelled')`, status, reason, id)
	} else {
		res, err = r.db.ExecContext(ctx, `
			UPDATE lab_orders SET status = ?
			WHERE id = ? AND status NOT IN ('completed', 'cancelled')`, status, id)
	}
	if err != nil {
		return apperrors.Database("failed to update lab order status", err)
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return apperrors.NotFound("lab order not found or already in a final state")
	}
	return nil
}

// CreateResult inserts the result and marks its order completed in one
// locked transaction, so a concurrent cancellation can't land between them.
func (r *Repository) CreateResult(ctx context.Context, res *Result) (*Result, error) {
	tx, err := r.db.BeginTxx(ctx, nil)
	if err != nil {
		return nil, apperrors.Database("failed to start transaction", err)
	}
	defer tx.Rollback()

	var status OrderStatus
	err = tx.GetContext(ctx, &status, `SELECT status FROM lab_orders WHERE id = ? FOR UPDATE`, res.LabOrderID)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("lab order not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to load lab order", err)
	}
	if status == OrderStatusCompleted || status == OrderStatusCancelled {
		return nil, apperrors.Conflict("lab order is already in a final state")
	}

	execRes, err := tx.ExecContext(ctx, `
		INSERT INTO lab_results (lab_order_id, patient_id, result_value, unit, reference_range, abnormal_flag, notes, performed_by)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
		res.LabOrderID, res.PatientID, res.ResultValue, res.Unit, res.ReferenceRange, res.AbnormalFlag, res.Notes, res.PerformedBy)
	if err != nil {
		return nil, apperrors.Database("failed to create lab result", err)
	}

	id, err := execRes.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new lab result id", err)
	}

	if _, err := tx.ExecContext(ctx, `UPDATE lab_orders SET status = 'completed' WHERE id = ?`, res.LabOrderID); err != nil {
		return nil, apperrors.Database("failed to complete lab order", err)
	}

	if err := tx.Commit(); err != nil {
		return nil, apperrors.Database("failed to commit lab result", err)
	}

	return r.FindResultByID(ctx, uint64(id))
}

func (r *Repository) FindResultByID(ctx context.Context, id uint64) (*Result, error) {
	var res Result
	err := r.db.GetContext(ctx, &res, `SELECT * FROM lab_results WHERE id = ? LIMIT 1`, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("lab result not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to find lab result", err)
	}
	return &res, nil
}

func (r *Repository) ListResultsByOrder(ctx context.Context, orderID uint64) ([]Result, error) {
	var list []Result
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM lab_results WHERE lab_order_id = ? ORDER BY created_at DESC`, orderID)
	if err != nil {
		return nil, apperrors.Database("failed to list lab results", err)
	}
	return list, nil
}

func (r *Repository) ListResultsByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Result, int64, error) {
	var total int64
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM lab_results WHERE patient_id = ?`, patientID); err != nil {
		return nil, 0, apperrors.Database("failed to count lab results", err)
	}

	var list []Result
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM lab_results WHERE patient_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
		patientID, limit, offset)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list lab results", err)
	}
	return list, total, nil
}
