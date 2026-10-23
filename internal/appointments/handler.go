package appointments

import (
	"strconv"
	"time"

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

	return response.Created(c, "Appointment booked successfully", ToResponse(created))
}

func (h *Handler) Get(c *fiber.Ctx) error {
	id, err := parseID(c, "id")
	if err != nil {
		return err
	}

	a, err := h.service.Get(c.Context(), id)
	if err != nil {
		return err
	}

	return response.OK(c, "Appointment retrieved successfully", ToResponse(a))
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

	return response.Paginated(c, "Appointments retrieved successfully", out, response.Meta{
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

	return response.Paginated(c, "Appointments retrieved successfully", out, response.Meta{
		Page: p.Page, Limit: p.Limit, Total: total, TotalPages: pagination.TotalPages(total, p.Limit),
	})
}

func (h *Handler) ListByProvider(c *fiber.Ctx) error {
	providerID, err := parseID(c, "providerId")
	if err != nil {
		return err
	}

	day := time.Now()
	if dateParam := c.Query("date"); dateParam != "" {
		parsed, err := time.Parse("2006-01-02", dateParam)
		if err != nil {
			return apperrors.Validation("invalid date", map[string]string{"date": "must be YYYY-MM-DD"})
		}
		day = parsed
	}

	list, err := h.service.ListByProvider(c.Context(), providerID, day)
	if err != nil {
		return err
	}

	out := make([]Response, 0, len(list))
	for i := range list {
		out = append(out, ToResponse(&list[i]))
	}

	return response.OK(c, "Provider schedule retrieved successfully", out)
}

func (h *Handler) SetStatus(c *fiber.Ctx) error {
	id, err := parseID(c, "id")
	if err != nil {
		return err
	}

	var in StatusInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	if err := h.service.SetStatus(c.Context(), actorID, id, in.Status, c.IP()); err != nil {
		return err
	}

	return response.OK(c, "Appointment status updated", nil)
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

	return response.OK(c, "Appointment cancelled", nil)
}

func (h *Handler) Reschedule(c *fiber.Ctx) error {
	id, err := parseID(c, "id")
	if err != nil {
		return err
	}

	var in RescheduleInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	updated, err := h.service.Reschedule(c.Context(), actorID, id, in, c.IP())
	if err != nil {
		return err
	}

	return response.OK(c, "Appointment rescheduled", ToResponse(updated))
}

func parseID(c *fiber.Ctx, param string) (uint64, error) {
	id, err := strconv.ParseUint(c.Params(param), 10, 64)
	if err != nil {
		return 0, apperrors.Validation("invalid id", nil)
	}
	return id, nil
}
