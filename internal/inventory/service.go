package inventory

import (
	"context"
	"strconv"

	"emr-backend/internal/audit"
	apperrors "emr-backend/pkg/errors"
)

type Service struct {
	repo  *Repository
	audit *audit.Service
}

func NewService(repo *Repository, auditSvc *audit.Service) *Service {
	return &Service{repo: repo, audit: auditSvc}
}

func (s *Service) CreateItem(ctx context.Context, actorID uint64, in CreateItemInput, ip string) (*Item, error) {
	i := &Item{
		Name:      in.Name,
		CreatedBy: actorID,
	}
	if in.Category != "" {
		i.Category = &in.Category
	}
	if in.Unit != "" {
		i.Unit = &in.Unit
	}
	if in.ReorderLevel != 0 {
		i.ReorderLevel = &in.ReorderLevel
	}

	created, err := s.repo.CreateItem(ctx, i)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionCreate, Module: "INVENTORY",
		EntityType: "inventory_item", EntityID: strconv.FormatUint(created.ID, 10),
		NewData: ToItemResponse(created), IPAddress: ip,
	})

	return created, nil
}

func (s *Service) GetItem(ctx context.Context, id uint64) (*Item, error) {
	return s.repo.FindItemByID(ctx, id)
}

func (s *Service) ListItems(ctx context.Context, filter ListItemsFilter, limit, offset int) ([]Item, int64, error) {
	return s.repo.ListItems(ctx, filter, limit, offset)
}

// CreateMovement converts the client's type + positive-magnitude quantity
// into the signed delta actually applied to quantity_on_hand: receipts
// increase, issues decrease, adjustments carry their own sign through
// unchanged (a correction can go either way).
func (s *Service) CreateMovement(ctx context.Context, actorID uint64, in CreateMovementInput, ip string) (*Movement, error) {
	movementType := MovementType(in.Type)

	delta := in.Quantity
	switch movementType {
	case MovementReceipt:
		if in.Quantity <= 0 {
			return nil, apperrors.Validation("validation failed", map[string]string{"quantity": "must be positive for a receipt"})
		}
		delta = in.Quantity
	case MovementIssue:
		if in.Quantity <= 0 {
			return nil, apperrors.Validation("validation failed", map[string]string{"quantity": "must be positive for an issue"})
		}
		delta = -in.Quantity
	case MovementAdjustment:
		delta = in.Quantity
	}

	m := &Movement{
		ItemID:      in.ItemID,
		Type:        movementType,
		Quantity:    delta,
		PerformedBy: actorID,
	}
	if in.Reason != "" {
		m.Reason = &in.Reason
	}

	created, err := s.repo.CreateMovement(ctx, m)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionCreate, Module: "INVENTORY",
		EntityType: "stock_movement", EntityID: strconv.FormatUint(created.ID, 10),
		NewData: ToMovementResponse(created), IPAddress: ip,
	})

	return created, nil
}

func (s *Service) ListMovementsByItem(ctx context.Context, itemID uint64) ([]Movement, error) {
	return s.repo.ListMovementsByItem(ctx, itemID)
}
