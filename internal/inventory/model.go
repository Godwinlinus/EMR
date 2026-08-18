package inventory

import "time"

type ItemStatus string

const (
	ItemActive       ItemStatus = "active"
	ItemDiscontinued ItemStatus = "discontinued"
)

type MovementType string

const (
	MovementReceipt    MovementType = "receipt"
	MovementIssue      MovementType = "issue"
	MovementAdjustment MovementType = "adjustment"
)

type Item struct {
	ID             uint64     `db:"id"`
	Name           string     `db:"name"`
	Category       *string    `db:"category"`
	Unit           *string    `db:"unit"`
	ReorderLevel   *uint16    `db:"reorder_level"`
	QuantityOnHand int        `db:"quantity_on_hand"`
	Status         ItemStatus `db:"status"`
	CreatedBy      uint64     `db:"created_by"`
	CreatedAt      time.Time  `db:"created_at"`
	UpdatedAt      time.Time  `db:"updated_at"`
}

type Movement struct {
	ID          uint64       `db:"id"`
	ItemID      uint64       `db:"item_id"`
	Type        MovementType `db:"type"`
	Quantity    int          `db:"quantity"`
	Reason      *string      `db:"reason"`
	PerformedBy uint64       `db:"performed_by"`
	CreatedAt   time.Time    `db:"created_at"`
}
