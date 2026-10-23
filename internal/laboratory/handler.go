package laboratory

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

func (h *Handler) CreateOrder(c *fiber.Ctx) error {
	var in CreateOrderInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	created, err := h.service.CreateOrder(c.Context(), actorID, in, c.IP())
	if err != nil {
		return err
	}

	return response.Created(c, "Lab order created successfully", ToOrderResponse(created))
}

func (h *Handler) GetOrder(c *fiber.Ctx) error {
	id, err := parseID(c, "id")
	if err != nil {
		return err
	}

	o, err := h.service.GetOrder(c.Context(), id)
	if err != nil {
		return err
	}

	return response.OK(c, "Lab order retrieved successfully", ToOrderResponse(o))
}

func (h *Handler) ListOrdersByPatient(c *fiber.Ctx) error {
	patientID, err := parseID(c, "patientId")
	if err != nil {
		return err
	}

	p := pagination.FromQuery(c)
	list, total, err := h.service.ListOrdersByPatient(c.Context(), patientID, p.Limit, p.Offset)
	if err != nil {
		return err
	}

	out := make([]OrderResponse, 0, len(list))
	for i := range list {
		out = append(out, ToOrderResponse(&list[i]))
	}

	return response.Paginated(c, "Lab orders retrieved successfully", out, response.Meta{
		Page: p.Page, Limit: p.Limit, Total: total, TotalPages: pagination.TotalPages(total, p.Limit),
	})
}

func (h *Handler) ListOrders(c *fiber.Ctx) error {
	var status *OrderStatus
	if s := c.Query("status"); s != "" {
		st := OrderStatus(s)
		status = &st
	}

	p := pagination.FromQuery(c)
	list, total, err := h.service.ListOrders(c.Context(), status, p.Limit, p.Offset)
	if err != nil {
		return err
	}

	out := make([]OrderResponse, 0, len(list))
	for i := range list {
		out = append(out, ToOrderResponse(&list[i]))
	}

	return response.Paginated(c, "Lab orders retrieved successfully", out, response.Meta{
		Page: p.Page, Limit: p.Limit, Total: total, TotalPages: pagination.TotalPages(total, p.Limit),
	})
}

func (h *Handler) ListOrdersByEncounter(c *fiber.Ctx) error {
	encounterID, err := parseID(c, "encounterId")
	if err != nil {
		return err
	}

	list, err := h.service.ListOrdersByEncounter(c.Context(), encounterID)
	if err != nil {
		return err
	}

	out := make([]OrderResponse, 0, len(list))
	for i := range list {
		out = append(out, ToOrderResponse(&list[i]))
	}
	return response.OK(c, "Lab orders retrieved successfully", out)
}

func (h *Handler) SetOrderStatus(c *fiber.Ctx) error {
	id, err := parseID(c, "id")
	if err != nil {
		return err
	}

	var in OrderStatusInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	updated, err := h.service.SetOrderStatus(c.Context(), actorID, id, in, c.IP())
	if err != nil {
		return err
	}

	return response.OK(c, "Lab order status updated", ToOrderResponse(updated))
}

func (h *Handler) CreateResult(c *fiber.Ctx) error {
	var in CreateResultInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	created, err := h.service.CreateResult(c.Context(), actorID, in, c.IP())
	if err != nil {
		return err
	}

	return response.Created(c, "Lab result recorded successfully", ToResultResponse(created))
}

func (h *Handler) ListResultsByOrder(c *fiber.Ctx) error {
	orderID, err := parseID(c, "orderId")
	if err != nil {
		return err
	}

	list, err := h.service.ListResultsByOrder(c.Context(), orderID)
	if err != nil {
		return err
	}

	out := make([]ResultResponse, 0, len(list))
	for i := range list {
		out = append(out, ToResultResponse(&list[i]))
	}
	return response.OK(c, "Lab results retrieved successfully", out)
}

func (h *Handler) ListResultsByPatient(c *fiber.Ctx) error {
	patientID, err := parseID(c, "patientId")
	if err != nil {
		return err
	}

	p := pagination.FromQuery(c)
	list, total, err := h.service.ListResultsByPatient(c.Context(), patientID, p.Limit, p.Offset)
	if err != nil {
		return err
	}

	out := make([]ResultResponse, 0, len(list))
	for i := range list {
		out = append(out, ToResultResponse(&list[i]))
	}

	return response.Paginated(c, "Lab results retrieved successfully", out, response.Meta{
		Page: p.Page, Limit: p.Limit, Total: total, TotalPages: pagination.TotalPages(total, p.Limit),
	})
}

func parseID(c *fiber.Ctx, param string) (uint64, error) {
	id, err := strconv.ParseUint(c.Params(param), 10, 64)
	if err != nil {
		return 0, apperrors.Validation("invalid id", nil)
	}
	return id, nil
}
