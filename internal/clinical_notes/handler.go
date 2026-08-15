package clinicalnotes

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

	return response.Created(c, "Clinical note created successfully", ToResponse(created))
}

func (h *Handler) ListByEncounter(c *fiber.Ctx) error {
	encounterID, err := strconv.ParseUint(c.Params("encounterId"), 10, 64)
	if err != nil {
		return apperrors.Validation("invalid encounter id", nil)
	}

	list, err := h.service.ListByEncounter(c.Context(), encounterID)
	if err != nil {
		return err
	}

	out := make([]Response, 0, len(list))
	for i := range list {
		out = append(out, ToResponse(&list[i]))
	}
	return response.OK(c, "Clinical notes retrieved successfully", out)
}

func (h *Handler) ListByPatient(c *fiber.Ctx) error {
	patientID, err := strconv.ParseUint(c.Params("patientId"), 10, 64)
	if err != nil {
		return apperrors.Validation("invalid patient id", nil)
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

	return response.Paginated(c, "Clinical notes retrieved successfully", out, response.Meta{
		Page: p.Page, Limit: p.Limit, Total: total, TotalPages: pagination.TotalPages(total, p.Limit),
	})
}

func (h *Handler) Update(c *fiber.Ctx) error {
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return apperrors.Validation("invalid id", nil)
	}

	var in UpdateInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	updated, err := h.service.Update(c.Context(), actorID, id, in, c.IP())
	if err != nil {
		return err
	}

	return response.OK(c, "Clinical note updated successfully", ToResponse(updated))
}
