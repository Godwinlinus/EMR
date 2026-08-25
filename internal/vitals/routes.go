package vitals

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	auth := middleware.RequireAuth(jwtSecret)
	view := middleware.RequirePermission("vitals.view")

	router.Get("/encounters/:encounterId/vitals", auth, view, h.ListByEncounter)
	router.Get("/patients/:patientId/vitals", auth, view, h.ListByPatient)

	g := router.Group("/vitals", auth)
	g.Post("/", middleware.RequirePermission("vitals.create"), h.Create)
}
