package patients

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
	created, duplicates, err := h.service.Create(c.Context(), actorID, in, c.IP())
	if err != nil {
		return err
	}
	if len(duplicates) > 0 {
		return response.ConflictWithData(c, "possible duplicate patient(s) found; resubmit with force=true to proceed anyway", duplicates)
	}

	return response.Created(c, "Patient registered successfully", ToResponse(created, nil))
}

func (h *Handler) Get(c *fiber.Ctx) error {
	id, err := parseID(c)
	if err != nil {
		return err
	}

	p, identifiers, err := h.service.Get(c.Context(), id)
	if err != nil {
		return err
	}

	return response.OK(c, "Patient retrieved successfully", ToResponse(p, identifiers))
}

func (h *Handler) Search(c *fiber.Ctx) error {
	p := pagination.FromQuery(c)
	query := c.Query("search", "")
	includeArchived := c.QueryBool("include_archived", false)

	list, total, err := h.service.Search(c.Context(), query, includeArchived, p.Limit, p.Offset)
	if err != nil {
		return err
	}

	out := make([]Response, 0, len(list))
	for i := range list {
		out = append(out, ToResponse(&list[i], nil))
	}

	return response.Paginated(c, "Patients retrieved successfully", out, response.Meta{
		Page: p.Page, Limit: p.Limit, Total: total, TotalPages: pagination.TotalPages(total, p.Limit),
	})
}

func (h *Handler) Update(c *fiber.Ctx) error {
	id, err := parseID(c)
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

	return response.OK(c, "Patient updated successfully", ToResponse(updated, nil))
}

func (h *Handler) Archive(c *fiber.Ctx) error {
	id, err := parseID(c)
	if err != nil {
		return err
	}

	var in ArchiveInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	if err := h.service.Archive(c.Context(), actorID, id, in.Reason, c.IP()); err != nil {
		return err
	}

	return response.OK(c, "Patient archived successfully", nil)
}

func parseID(c *fiber.Ctx) (uint64, error) {
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return 0, apperrors.Validation("invalid id", nil)
	}
	return id, nil
}
