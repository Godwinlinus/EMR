package inventory

import (
	"strconv"

	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
	apperrors "emr-backend/pkg/errors"
	"emr-backend/pkg/pagination"
	"emr-backend/pkg/response"
	"emr-backend/pkg/validator"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{service: service}
}

func (h *Handler) CreateItem(c *fiber.Ctx) error {
	var in CreateItemInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	created, err := h.service.CreateItem(c.Context(), actorID, in, c.IP())
	if err != nil {
		return err
	}

	return response.Created(c, "Inventory item created successfully", ToItemResponse(created))
}

func (h *Handler) GetItem(c *fiber.Ctx) error {
	id, err := parseID(c, "id")
	if err != nil {
		return err
	}

	item, err := h.service.GetItem(c.Context(), id)
	if err != nil {
		return err
	}

	return response.OK(c, "Inventory item retrieved successfully", ToItemResponse(item))
}

func (h *Handler) ListItems(c *fiber.Ctx) error {
	filter := ListItemsFilter{
		Category: c.Query("category"),
		LowStock: c.QueryBool("low_stock", false),
	}

	p := pagination.FromQuery(c)
	list, total, err := h.service.ListItems(c.Context(), filter, p.Limit, p.Offset)
	if err != nil {
		return err
	}

	out := make([]ItemResponse, 0, len(list))
	for i := range list {
		out = append(out, ToItemResponse(&list[i]))
	}

	return response.Paginated(c, "Inventory items retrieved successfully", out, response.Meta{
		Page: p.Page, Limit: p.Limit, Total: total, TotalPages: pagination.TotalPages(total, p.Limit),
	})
}

func (h *Handler) CreateMovement(c *fiber.Ctx) error {
	var in CreateMovementInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	created, err := h.service.CreateMovement(c.Context(), actorID, in, c.IP())
	if err != nil {
		return err
	}

	return response.Created(c, "Stock movement recorded successfully", ToMovementResponse(created))
}

func (h *Handler) ListMovementsByItem(c *fiber.Ctx) error {
	itemID, err := parseID(c, "id")
	if err != nil {
		return err
	}

	list, err := h.service.ListMovementsByItem(c.Context(), itemID)
	if err != nil {
		return err
	}

	out := make([]MovementResponse, 0, len(list))
	for i := range list {
		out = append(out, ToMovementResponse(&list[i]))
	}
	return response.OK(c, "Stock movements retrieved successfully", out)
}

func parseID(c *fiber.Ctx, param string) (uint64, error) {
	id, err := strconv.ParseUint(c.Params(param), 10, 64)
	if err != nil {
		return 0, apperrors.Validation("invalid id", nil)
	}
	return id, nil
}
