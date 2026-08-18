package reports

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	g := router.Group("/reports", middleware.RequireAuth(jwtSecret), middleware.RequirePermission("reports.view"))
	g.Get("/patients-summary", h.PatientsSummary)
	g.Get("/appointments-summary", h.AppointmentsSummary)
	g.Get("/revenue-summary", h.RevenueSummary)
}
