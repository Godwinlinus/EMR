package inventory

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

func (r *Repository) CreateItem(ctx context.Context, i *Item) (*Item, error) {
	res, err := r.db.ExecContext(ctx, `
		INSERT INTO inventory_items (name, category, unit, reorder_level, created_by)
		VALUES (?, ?, ?, ?, ?)`,
		i.Name, i.Category, i.Unit, i.ReorderLevel, i.CreatedBy)
	if err != nil {
		return nil, apperrors.Database("failed to create inventory item", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new inventory item id", err)
	}
	return r.FindItemByID(ctx, uint64(id))
}

func (r *Repository) FindItemByID(ctx context.Context, id uint64) (*Item, error) {
	var i Item
	err := r.db.GetContext(ctx, &i, `SELECT * FROM inventory_items WHERE id = ? LIMIT 1`, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("inventory item not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to find inventory item", err)
	}
	return &i, nil
}

type ListItemsFilter struct {
	Category string
	LowStock bool
}

func (r *Repository) ListItems(ctx context.Context, filter ListItemsFilter, limit, offset int) ([]Item, int64, error) {
	conditions := []string{"status = 'active'"}
	args := []interface{}{}

	if filter.Category != "" {
		conditions = append(conditions, "category = ?")
		args = append(args, filter.Category)
	}
	if filter.LowStock {
		conditions = append(conditions, "reorder_level IS NOT NULL AND quantity_on_hand <= reorder_level")
	}
	where := "WHERE " + strings.Join(conditions, " AND ")

	var total int64
	if err := r.db.GetContext(ctx, &total, `SELECT COUNT(*) FROM inventory_items `+where, args...); err != nil {
		return nil, 0, apperrors.Database("failed to count inventory items", err)
	}

	var list []Item
	query := `SELECT * FROM inventory_items ` + where + ` ORDER BY name LIMIT ? OFFSET ?`
	err := r.db.SelectContext(ctx, &list, query, append(args, limit, offset)...)
	if err != nil {
		return nil, 0, apperrors.Database("failed to list inventory items", err)
	}
	return list, total, nil
}

// CreateMovement locks the item row for the duration of the write, so two
// concurrent movements against the same item can't both push
// quantity_on_hand negative — same row-locking approach as
// internal/billing/repository.go:CreatePayment.
func (r *Repository) CreateMovement(ctx context.Context, m *Movement) (*Movement, error) {
	tx, err := r.db.BeginTxx(ctx, nil)
	if err != nil {
		return nil, apperrors.Database("failed to start transaction", err)
	}
	defer tx.Rollback()

	var onHand int
	err = tx.GetContext(ctx, &onHand, `SELECT quantity_on_hand FROM inventory_items WHERE id = ? FOR UPDATE`, m.ItemID)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, apperrors.NotFound("inventory item not found")
	}
	if err != nil {
		return nil, apperrors.Database("failed to load inventory item", err)
	}

	newOnHand := onHand + m.Quantity
	if newOnHand < 0 {
		return nil, apperrors.Validation("validation failed", map[string]string{
			"quantity": "would take quantity on hand below zero",
		})
	}

	res, err := tx.ExecContext(ctx, `
		INSERT INTO stock_movements (item_id, type, quantity, reason, performed_by)
		VALUES (?, ?, ?, ?, ?)`,
		m.ItemID, m.Type, m.Quantity, m.Reason, m.PerformedBy)
	if err != nil {
		return nil, apperrors.Database("failed to record stock movement", err)
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, apperrors.Database("failed to read new movement id", err)
	}

	if _, err := tx.ExecContext(ctx, `UPDATE inventory_items SET quantity_on_hand = ? WHERE id = ?`, newOnHand, m.ItemID); err != nil {
		return nil, apperrors.Database("failed to update quantity on hand", err)
	}

	if err := tx.Commit(); err != nil {
		return nil, apperrors.Database("failed to commit stock movement", err)
	}

	var movement Movement
	if err := r.db.GetContext(ctx, &movement, `SELECT * FROM stock_movements WHERE id = ?`, id); err != nil {
		return nil, apperrors.Database("failed to load new movement", err)
	}
	return &movement, nil
}

func (r *Repository) ListMovementsByItem(ctx context.Context, itemID uint64) ([]Movement, error) {
	var list []Movement
	err := r.db.SelectContext(ctx, &list,
		`SELECT * FROM stock_movements WHERE item_id = ? ORDER BY created_at DESC`, itemID)
	if err != nil {
		return nil, apperrors.Database("failed to list stock movements", err)
	}
	return list, nil
}
