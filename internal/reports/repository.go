package reports

import (
	"context"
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

func (r *Repository) PatientsSummary(ctx context.Context, from, to time.Time) (*PatientsSummary, error) {
	type row struct {
		Gender string `db:"gender"`
		Count  int64  `db:"count"`
	}
	var rows []row
	err := r.db.SelectContext(ctx, &rows, `
		SELECT gender, COUNT(*) AS count FROM patients
		WHERE created_at >= ? AND created_at < ?
		GROUP BY gender`, from, to)
	if err != nil {
		return nil, apperrors.Database("failed to summarize patients", err)
	}

	summary := &PatientsSummary{ByGender: make(map[string]int64)}
	for _, rw := range rows {
		summary.ByGender[rw.Gender] = rw.Count
		summary.Total += rw.Count
	}
	return summary, nil
}

func (r *Repository) AppointmentsSummary(ctx context.Context, from, to time.Time) (*AppointmentsSummary, error) {
	type row struct {
		Status string `db:"status"`
		Count  int64  `db:"count"`
	}
	var rows []row
	err := r.db.SelectContext(ctx, &rows, `
		SELECT status, COUNT(*) AS count FROM appointments
		WHERE scheduled_start >= ? AND scheduled_start < ?
		GROUP BY status`, from, to)
	if err != nil {
		return nil, apperrors.Database("failed to summarize appointments", err)
	}

	summary := &AppointmentsSummary{ByStatus: make(map[string]int64)}
	for _, rw := range rows {
		summary.ByStatus[rw.Status] = rw.Count
		summary.Total += rw.Count
	}
	return summary, nil
}

func (r *Repository) RevenueSummary(ctx context.Context, from, to time.Time) (*RevenueSummary, error) {
	var totalInvoiced float64
	err := r.db.GetContext(ctx, &totalInvoiced, `
		SELECT COALESCE(SUM(total_amount), 0) FROM invoices
		WHERE created_at >= ? AND created_at < ? AND status != 'cancelled'`, from, to)
	if err != nil {
		return nil, apperrors.Database("failed to summarize invoiced revenue", err)
	}

	type row struct {
		Method string  `db:"method"`
		Amount float64 `db:"amount"`
	}
	var rows []row
	err = r.db.SelectContext(ctx, &rows, `
		SELECT method, COALESCE(SUM(amount), 0) AS amount FROM payments
		WHERE created_at >= ? AND created_at < ?
		GROUP BY method`, from, to)
	if err != nil {
		return nil, apperrors.Database("failed to summarize collected revenue", err)
	}

	summary := &RevenueSummary{TotalInvoiced: totalInvoiced, CollectedByMethod: make(map[string]float64)}
	for _, rw := range rows {
		summary.CollectedByMethod[rw.Method] = rw.Amount
		summary.TotalCollected += rw.Amount
	}
	summary.Outstanding = summary.TotalInvoiced - summary.TotalCollected

	return summary, nil
}
