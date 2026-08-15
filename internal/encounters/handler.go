package encounters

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

	return response.Created(c, "Encounter created successfully", ToResponse(created))
}

func (h *Handler) Get(c *fiber.Ctx) error {
	id, err := parseID(c, "id")
	if err != nil {
		return err
	}

	e, err := h.service.Get(c.Context(), id)
	if err != nil {
		return err
	}

	return response.OK(c, "Encounter retrieved successfully", ToResponse(e))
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

	return response.Paginated(c, "Encounters retrieved successfully", out, response.Meta{
		Page: p.Page, Limit: p.Limit, Total: total, TotalPages: pagination.TotalPages(total, p.Limit),
	})
}

func (h *Handler) Update(c *fiber.Ctx) error {
	id, err := parseID(c, "id")
	if err != nil {
		return err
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

	return response.OK(c, "Encounter updated successfully", ToResponse(updated))
}

func parseID(c *fiber.Ctx, param string) (uint64, error) {
	id, err := strconv.ParseUint(c.Params(param), 10, 64)
	if err != nil {
		return 0, apperrors.Validation("invalid id", nil)
	}
	return id, nil
}
