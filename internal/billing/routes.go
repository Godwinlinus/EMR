package billing

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	auth := middleware.RequireAuth(jwtSecret)
	invoiceView := middleware.RequirePermission("billing.invoice.view")
	paymentView := middleware.RequirePermission("billing.payment.view")

	router.Get("/patients/:patientId/invoices", auth, invoiceView, h.ListInvoicesByPatient)
	router.Get("/patients/:patientId/payments", auth, paymentView, h.ListPaymentsByPatient)

	invoices := router.Group("/invoices", auth)
	invoices.Post("/", middleware.RequirePermission("billing.invoice.create"), h.CreateInvoice)
	invoices.Get("/", invoiceView, h.ListAllInvoices)
	invoices.Get("/:id", invoiceView, h.GetInvoice)
	invoices.Get("/:id/items", invoiceView, h.ListItemsByInvoice)
	invoices.Get("/:id/payments", paymentView, h.ListPaymentsByInvoice)
	invoices.Patch("/:id/cancel", middleware.RequirePermission("billing.invoice.cancel"), h.CancelInvoice)

	payments := router.Group("/payments", auth)
	payments.Post("/", middleware.RequirePermission("billing.payment.create"), h.CreatePayment)
}
