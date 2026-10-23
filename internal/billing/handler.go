package billing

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

func (h *Handler) CreateInvoice(c *fiber.Ctx) error {
	var in CreateInvoiceInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	created, err := h.service.CreateInvoice(c.Context(), actorID, in, c.IP())
	if err != nil {
		return err
	}

	return response.Created(c, "Invoice created successfully", ToInvoiceResponse(created))
}

func (h *Handler) GetInvoice(c *fiber.Ctx) error {
	id, err := parseID(c, "id")
	if err != nil {
		return err
	}

	inv, err := h.service.GetInvoice(c.Context(), id)
	if err != nil {
		return err
	}

	return response.OK(c, "Invoice retrieved successfully", ToInvoiceResponse(inv))
}

func (h *Handler) ListInvoicesByPatient(c *fiber.Ctx) error {
	patientID, err := parseID(c, "patientId")
	if err != nil {
		return err
	}

	p := pagination.FromQuery(c)
	list, total, err := h.service.ListInvoicesByPatient(c.Context(), patientID, p.Limit, p.Offset)
	if err != nil {
		return err
	}

	out := make([]InvoiceResponse, 0, len(list))
	for i := range list {
		out = append(out, ToInvoiceResponse(&list[i]))
	}

	return response.Paginated(c, "Invoices retrieved successfully", out, response.Meta{
		Page: p.Page, Limit: p.Limit, Total: total, TotalPages: pagination.TotalPages(total, p.Limit),
	})
}

func (h *Handler) ListAllInvoices(c *fiber.Ctx) error {
	var status *InvoiceStatus
	if s := c.Query("status"); s != "" {
		st := InvoiceStatus(s)
		status = &st
	}

	p := pagination.FromQuery(c)
	list, total, err := h.service.ListAllInvoices(c.Context(), status, p.Limit, p.Offset)
	if err != nil {
		return err
	}

	out := make([]InvoiceResponse, 0, len(list))
	for i := range list {
		out = append(out, ToInvoiceResponse(&list[i]))
	}

	return response.Paginated(c, "Invoices retrieved successfully", out, response.Meta{
		Page: p.Page, Limit: p.Limit, Total: total, TotalPages: pagination.TotalPages(total, p.Limit),
	})
}

func (h *Handler) ListItemsByInvoice(c *fiber.Ctx) error {
	invoiceID, err := parseID(c, "id")
	if err != nil {
		return err
	}

	list, err := h.service.ListItemsByInvoice(c.Context(), invoiceID)
	if err != nil {
		return err
	}

	out := make([]InvoiceItemResponse, 0, len(list))
	for i := range list {
		out = append(out, ToInvoiceItemResponse(&list[i]))
	}
	return response.OK(c, "Invoice items retrieved successfully", out)
}

func (h *Handler) CancelInvoice(c *fiber.Ctx) error {
	id, err := parseID(c, "id")
	if err != nil {
		return err
	}

	var in CancelInvoiceInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	if err := h.service.CancelInvoice(c.Context(), actorID, id, in.Reason, c.IP()); err != nil {
		return err
	}

	return response.OK(c, "Invoice cancelled", nil)
}

func (h *Handler) CreatePayment(c *fiber.Ctx) error {
	var in CreatePaymentInput
	if err := c.BodyParser(&in); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(in); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	actorID := middleware.CurrentUserID(c)
	created, err := h.service.CreatePayment(c.Context(), actorID, in, c.IP())
	if err != nil {
		return err
	}

	return response.Created(c, "Payment recorded successfully", ToPaymentResponse(created))
}

func (h *Handler) ListPaymentsByInvoice(c *fiber.Ctx) error {
	invoiceID, err := parseID(c, "id")
	if err != nil {
		return err
	}

	list, err := h.service.ListPaymentsByInvoice(c.Context(), invoiceID)
	if err != nil {
		return err
	}

	out := make([]PaymentResponse, 0, len(list))
	for i := range list {
		out = append(out, ToPaymentResponse(&list[i]))
	}
	return response.OK(c, "Payments retrieved successfully", out)
}

func (h *Handler) ListPaymentsByPatient(c *fiber.Ctx) error {
	patientID, err := parseID(c, "patientId")
	if err != nil {
		return err
	}

	p := pagination.FromQuery(c)
	list, total, err := h.service.ListPaymentsByPatient(c.Context(), patientID, p.Limit, p.Offset)
	if err != nil {
		return err
	}

	out := make([]PaymentResponse, 0, len(list))
	for i := range list {
		out = append(out, ToPaymentResponse(&list[i]))
	}

	return response.Paginated(c, "Payments retrieved successfully", out, response.Meta{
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
