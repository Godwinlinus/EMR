package pharmacy

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	auth := middleware.RequireAuth(jwtSecret)
	view := middleware.RequirePermission("pharmacy.prescriptions.view")

	router.Get("/patients/:patientId/prescriptions", auth, view, h.ListByPatient)
	router.Get("/encounters/:encounterId/prescriptions", auth, view, h.ListByEncounter)

	g := router.Group("/prescriptions", auth)
	g.Post("/", middleware.RequirePermission("pharmacy.prescriptions.create"), h.Create)
	g.Get("/", view, h.ListAll)
	g.Get("/:id", view, h.Get)
	g.Patch("/:id/dispense", middleware.RequirePermission("pharmacy.prescriptions.dispense"), h.Dispense)
	g.Patch("/:id/cancel", middleware.RequirePermission("pharmacy.prescriptions.cancel"), h.Cancel)
}
