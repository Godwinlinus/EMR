package clinicalnotes

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	auth := middleware.RequireAuth(jwtSecret)
	view := middleware.RequirePermission("clinical_notes.view")

	router.Get("/encounters/:encounterId/clinical-notes", auth, view, h.ListByEncounter)
	router.Get("/patients/:patientId/clinical-notes", auth, view, h.ListByPatient)

	g := router.Group("/clinical-notes", auth)
	g.Post("/", middleware.RequirePermission("clinical_notes.create"), h.Create)
	g.Put("/:id", middleware.RequirePermission("clinical_notes.update"), h.Update)
}
