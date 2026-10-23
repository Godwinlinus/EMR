package appointments

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	auth := middleware.RequireAuth(jwtSecret)
	view := middleware.RequirePermission("appointments.view")

	router.Get("/patients/:patientId/appointments", auth, view, h.ListByPatient)
	router.Get("/providers/:providerId/appointments", auth, view, h.ListByProvider)

	g := router.Group("/appointments", auth)
	g.Post("/", middleware.RequirePermission("appointments.create"), h.Create)
	g.Get("/", view, h.ListAll)
	g.Get("/:id", view, h.Get)
	g.Patch("/:id/status", middleware.RequirePermission("appointments.update"), h.SetStatus)
	g.Patch("/:id/reschedule", middleware.RequirePermission("appointments.update"), h.Reschedule)
	g.Patch("/:id/cancel", middleware.RequirePermission("appointments.cancel"), h.Cancel)
}
