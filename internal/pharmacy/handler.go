package pharmacy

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

func (h *Handler) Create(c *fiber.Ctx) error {
	var in CreateInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	created, err := h.service.Create(c.Context(), actorID, in, c.IP())
	if err != nil {
		return err
	}

	return response.Created(c, "Prescription created successfully", ToResponse(created))
}

func (h *Handler) Get(c *fiber.Ctx) error {
	id, err := parseID(c, "id")
	if err != nil {
		return err
	}

	p, err := h.service.Get(c.Context(), id)
	if err != nil {
		return err
	}

	return response.OK(c, "Prescription retrieved successfully", ToResponse(p))
}

func (h *Handler) ListByPatient(c *fiber.Ctx) error {
	patientID, err := parseID(c, "patientId")
	if err != nil {
		return err
	}

	p := pagination.FromQuery(c)
	list, total, err := h.service.ListByPatient(c.Context(), patientID, p.Limit, p.Offset)
	if err != nil {
		return err
	}

	out := make([]Response, 0, len(list))
	for i := range list {
		out = append(out, ToResponse(&list[i]))
	}

	return response.Paginated(c, "Prescriptions retrieved successfully", out, response.Meta{
		Page: p.Page, Limit: p.Limit, Total: total, TotalPages: pagination.TotalPages(total, p.Limit),
	})
}

func (h *Handler) ListAll(c *fiber.Ctx) error {
	var status *Status
	if s := c.Query("status"); s != "" {
		st := Status(s)
		status = &st
	}

	p := pagination.FromQuery(c)
	list, total, err := h.service.ListAll(c.Context(), status, p.Limit, p.Offset)
	if err != nil {
		return err
	}

	out := make([]Response, 0, len(list))
	for i := range list {
		out = append(out, ToResponse(&list[i]))
	}

	return response.Paginated(c, "Prescriptions retrieved successfully", out, response.Meta{
		Page: p.Page, Limit: p.Limit, Total: total, TotalPages: pagination.TotalPages(total, p.Limit),
	})
}

func (h *Handler) ListByEncounter(c *fiber.Ctx) error {
	encounterID, err := parseID(c, "encounterId")
	if err != nil {
		return err
	}

	list, err := h.service.ListByEncounter(c.Context(), encounterID)
	if err != nil {
		return err
	}

	out := make([]Response, 0, len(list))
	for i := range list {
		out = append(out, ToResponse(&list[i]))
	}
	return response.OK(c, "Prescriptions retrieved successfully", out)
}

func (h *Handler) Dispense(c *fiber.Ctx) error {
	id, err := parseID(c, "id")
	if err != nil {
		return err
	}

	actorID := middleware.CurrentUserID(c)
	updated, err := h.service.Dispense(c.Context(), actorID, id, c.IP())
	if err != nil {
		return err
	}

	return response.OK(c, "Prescription dispensed", ToResponse(updated))
}

func (h *Handler) Cancel(c *fiber.Ctx) error {
	id, err := parseID(c, "id")
	if err != nil {
		return err
	}

	var in CancelInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	if err := h.service.Cancel(c.Context(), actorID, id, in.Reason, c.IP()); err != nil {
		return err
	}

	return response.OK(c, "Prescription cancelled", nil)
}

func parseID(c *fiber.Ctx, param string) (uint64, error) {
	id, err := strconv.ParseUint(c.Params(param), 10, 64)
	if err != nil {
		return 0, apperrors.Validation("invalid id", nil)
	}
	return id, nil
}
