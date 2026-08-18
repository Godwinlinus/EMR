package inventory

import "time"

type CreateItemInput struct {
	Name         string `json:"name" validate:"required,max=255"`
	Category     string `json:"category" validate:"omitempty,max=100"`
	Unit         string `json:"unit" validate:"omitempty,max=50"`
	ReorderLevel uint16 `json:"reorder_level" validate:"omitempty"`
}

type CreateMovementInput struct {
	ItemID   uint64 `json:"item_id" validate:"required"`
	Type     string `json:"type" validate:"required,oneof=receipt issue adjustment"`
	Quantity int    `json:"quantity" validate:"required"`
	Reason   string `json:"reason" validate:"omitempty,max=255"`
}

type ItemResponse struct {
	ID             uint64     `json:"id"`
	Name           string     `json:"name"`
	Category       *string    `json:"category"`
	Unit           *string    `json:"unit"`
	ReorderLevel   *uint16    `json:"reorder_level"`
	QuantityOnHand int        `json:"quantity_on_hand"`
	Status         ItemStatus `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

func ToItemResponse(i *Item) ItemResponse {
	return ItemResponse{
		ID: i.ID, Name: i.Name, Category: i.Category, Unit: i.Unit, ReorderLevel: i.ReorderLevel,
		QuantityOnHand: i.QuantityOnHand, Status: i.Status, CreatedAt: i.CreatedAt, UpdatedAt: i.UpdatedAt,
	}
}

type MovementResponse struct {
	ID          uint64       `json:"id"`
	ItemID      uint64       `json:"item_id"`
	Type        MovementType `json:"type"`
	Quantity    int          `json:"quantity"`
	Reason      *string      `json:"reason"`
	PerformedBy uint64       `json:"performed_by"`
	CreatedAt   time.Time    `json:"created_at"`
}

func ToMovementResponse(m *Movement) MovementResponse {
	return MovementResponse{
		ID: m.ID, ItemID: m.ItemID, Type: m.Type, Quantity: m.Quantity,
		Reason: m.Reason, PerformedBy: m.PerformedBy, CreatedAt: m.CreatedAt,
	}
}
