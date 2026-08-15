package diagnoses

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	auth := middleware.RequireAuth(jwtSecret)
	view := middleware.RequirePermission("diagnoses.view")

	router.Get("/encounters/:encounterId/diagnoses", auth, view, h.ListByEncounter)
	router.Get("/patients/:patientId/diagnoses", auth, view, h.ListByPatient)

	g := router.Group("/diagnoses", auth)
	g.Post("/", middleware.RequirePermission("diagnoses.create"), h.Create)
}
