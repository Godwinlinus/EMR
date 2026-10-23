package billing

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

// Create inserts the invoice and items in one transaction; total_amount is
// computed server-side from the items, never trusted from the client.
func (r *Repository) Create(ctx context.Context, inv *Invoice, items []InvoiceItem) (*Invoice, error) {
	tx, err := r.db.BeginTxx(ctx, nil)
	if err != nil {
		return nil, apperrors.Database("failed to start transaction", err)
	}
	defer tx.Rollback()

	res, err := tx.ExecContext(ctx, `
		INSERT INTO invoices (patient_id, encounter_id, notes, created_by)
		VALUES (?, ?, ?, ?)`,
		inv.PatientID, inv.EncounterID, inv.Notes, inv.CreatedBy)
	if err != nil {
		return nil, apperrors.Database("failed to create invoice", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new invoice id", err)
	}

	var total float64
	for _, item := range items {
		amount := item.UnitPrice * float64(item.Quantity)
		total += amount
		if _, err := tx.ExecContext(ctx, `
			INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, amount)
			VALUES (?, ?, ?, ?, ?)`,
			id, item.Description, item.Quantity, item.UnitPrice, amount); err != nil {
			return nil, apperrors.Database("failed to create invoice item", err)
		}
	}

	if _, err := tx.ExecContext(ctx, `UPDATE invoices SET total_amount = ? WHERE id = ?`, total, id); err != nil {
		return nil, apperrors.Database("failed to set invoice total", err)
	}

	if err := tx.Commit(); err != nil {
		return nil, apperrors.Database("failed to commit invoice", err)
	}

	return r.FindByID(ctx, uint64(id))
}

func (r *Repository) FindByID(ctx context.Context, id uint64) (*Invoice, error) {
	var inv Invoice
	err := r.db.GetContext(ctx, &inv, `SELECT * FROM invoices WHERE id = ? LIMIT 1`, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("invoice not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to find invoice", err)
	}
	return &inv, nil
}

func (r *Repository) ListByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Invoice, int64, error) {
	var total int64
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM invoices WHERE patient_id = ?`, patientID); err != nil {
		return nil, 0, apperrors.Database("failed to count invoices", err)
	}

	var list []Invoice
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM invoices WHERE patient_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
		patientID, limit, offset)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list invoices", err)
	}
	return list, total, nil
}

// ListAll powers the cashier/billing dashboard: every invoice across all
// patients, optionally filtered by status.
func (r *Repository) ListAll(ctx context.Context, status *InvoiceStatus, limit, offset int) ([]Invoice, int64, error) {
	where := ""
	args := []interface{}{}
	if status != nil {
		where = `WHERE status = ?`
		args = append(args, *status)
	}

	var total int64
	countArgs := append([]interface{}{}, args...)
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM invoices `+where, countArgs...); err != nil {
		return nil, 0, apperrors.Database("failed to count invoices", err)
	}

	var list []Invoice
	listArgs := append(append([]interface{}{}, args...), limit, offset)
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM invoices `+where+` ORDER BY created_at DESC LIMIT ? OFFSET ?`, listArgs...)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list invoices", err)
	}
	return list, total, nil
}

func (r *Repository) ListItemsByInvoice(ctx context.Context, invoiceID uint64) ([]InvoiceItem, error) {
	var list []InvoiceItem
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY id`, invoiceID)
	if err != nil {
		return nil, apperrors.Database("failed to list invoice items", err)
	}
	return list, nil
}

func (r *Repository) Cancel(ctx context.Context, id uint64, reason string) error {
	res, err := r.db.ExecContext(ctx, `
		UPDATE invoices SET status = 'cancelled', cancellation_reason = ?
		WHERE id = ? AND status = 'unpaid' AND amount_paid = 0`, reason, id)
	if err != nil {
		return apperrors.Database("failed to cancel invoice", err)
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return apperrors.Conflict("invoice not found, already has payments, or already in a final state")
	}
	return nil
}

// CreatePayment locks the invoice row so two concurrent payments can't both
// push amount_paid past total_amount.
func (r *Repository) CreatePayment(ctx context.Context, p *Payment) (*Payment, error) {
	tx, err := r.db.BeginTxx(ctx, nil)
	if err != nil {
		return nil, apperrors.Database("failed to start transaction", err)
	}
	defer tx.Rollback()

	var inv Invoice
	err = tx.GetContext(ctx, &inv, `SELECT * FROM invoices WHERE id = ? FOR UPDATE`, p.InvoiceID)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("invoice not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to load invoice", err)
	}
	if inv.Status == InvoiceStatusCancelled || inv.Status == InvoiceStatusPaid {
		return nil, apperrors.Conflict("invoice is already in a final state")
	}

	remaining := inv.TotalAmount - inv.AmountPaid
	if p.Amount > remaining {
		return nil, apperrors.Validation("validation failed", map[string]string{
			"amount": "exceeds the invoice's remaining balance",
		})
	}

	res, err := tx.ExecContext(ctx, `
		INSERT INTO payments (invoice_id, patient_id, amount, method, reference, received_by)
		VALUES (?, ?, ?, ?, ?, ?)`,
		p.InvoiceID, inv.PatientID, p.Amount, p.Method, p.Reference, p.ReceivedBy)
	if err != nil {
		return nil, apperrors.Database("failed to record payment", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new payment id", err)
	}

	newAmountPaid := inv.AmountPaid + p.Amount
	newStatus := InvoiceStatusPartiallyPaid
	if newAmountPaid >= inv.TotalAmount {
		newStatus = InvoiceStatusPaid
	}
	if _, err := tx.ExecContext(ctx, `
		UPDATE invoices SET amount_paid = ?, status = ? WHERE id = ?`,
		newAmountPaid, newStatus, p.InvoiceID); err != nil {
		return nil, apperrors.Database("failed to update invoice balance", err)
	}

	if err := tx.Commit(); err != nil {
		return nil, apperrors.Database("failed to commit payment", err)
	}

	var payment Payment
	if err := r.db.GetContext(ctx, &payment, `SELECT * FROM payments WHERE id = ?`, id); err != nil {
		return nil, apperrors.Database("failed to load new payment", err)
	}
	return &payment, nil
}

func (r *Repository) ListPaymentsByInvoice(ctx context.Context, invoiceID uint64) ([]Payment, error) {
	var list []Payment
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM payments WHERE invoice_id = ? ORDER BY created_at DESC`, invoiceID)
	if err != nil {
		return nil, apperrors.Database("failed to list payments", err)
	}
	return list, nil
}

func (r *Repository) ListPaymentsByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Payment, int64, error) {
	var total int64
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM payments WHERE patient_id = ?`, patientID); err != nil {
		return nil, 0, apperrors.Database("failed to count payments", err)
	}

	var list []Payment
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM payments WHERE patient_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
		patientID, limit, offset)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list payments", err)
	}
	return list, total, nil
}
