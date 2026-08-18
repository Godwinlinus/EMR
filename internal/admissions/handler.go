package admissions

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

func (h *Handler) CreateBed(c *fiber.Ctx) error {
	var in CreateBedInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	created, err := h.service.CreateBed(c.Context(), actorID, in, c.IP())
	if err != nil {
		return err
	}

	return response.Created(c, "Bed created successfully", ToBedResponse(created))
}

func (h *Handler) ListBeds(c *fiber.Ctx) error {
	var status *BedStatus
	if s := c.Query("status"); s != "" {
		bs := BedStatus(s)
		status = &bs
	}

	list, err := h.service.ListBeds(c.Context(), status)
	if err != nil {
		return err
	}

	out := make([]BedResponse, 0, len(list))
	for i := range list {
		out = append(out, ToBedResponse(&list[i]))
	}
	return response.OK(c, "Beds retrieved successfully", out)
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

	return response.Created(c, "Patient admitted successfully", ToResponse(created))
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

	return response.OK(c, "Admission retrieved successfully", ToResponse(a))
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

	return response.Paginated(c, "Admissions retrieved successfully", out, response.Meta{
		Page: p.Page, Limit: p.Limit, Total: total, TotalPages: pagination.TotalPages(total, p.Limit),
	})
}

func (h *Handler) ListByStatus(c *fiber.Ctx) error {
	status := AdmissionStatus(c.Query("status", string(StatusAdmitted)))

	list, err := h.service.ListByStatus(c.Context(), status)
	if err != nil {
		return err
	}

	out := make([]Response, 0, len(list))
	for i := range list {
		out = append(out, ToResponse(&list[i]))
	}
	return response.OK(c, "Admissions retrieved successfully", out)
}

func (h *Handler) Transfer(c *fiber.Ctx) error {
	id, err := parseID(c, "id")
	if err != nil {
		return err
	}

	var in TransferInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	updated, err := h.service.Transfer(c.Context(), actorID, id, in, c.IP())
	if err != nil {
		return err
	}

	return response.OK(c, "Patient transferred", ToResponse(updated))
}

func (h *Handler) Discharge(c *fiber.Ctx) error {
	id, err := parseID(c, "id")
	if err != nil {
		return err
	}

	var in DischargeInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	updated, err := h.service.Discharge(c.Context(), actorID, id, in, c.IP())
	if err != nil {
		return err
	}

	return response.OK(c, "Patient discharged", ToResponse(updated))
}

func parseID(c *fiber.Ctx, param string) (uint64, error) {
	id, err := strconv.ParseUint(c.Params(param), 10, 64)
	if err != nil {
		return 0, apperrors.Validation("invalid id", nil)
	}
	return id, nil
}
