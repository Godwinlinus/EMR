package admissions

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	auth := middleware.RequireAuth(jwtSecret)
	view := middleware.RequirePermission("admissions.view")

	beds := router.Group("/beds", auth)
	beds.Post("/", middleware.RequirePermission("admissions.create"), h.CreateBed)
	beds.Get("/", view, h.ListBeds)

	router.Get("/patients/:patientId/admissions", auth, view, h.ListByPatient)

	g := router.Group("/admissions", auth)
	g.Post("/", middleware.RequirePermission("admissions.create"), h.Create)
	g.Get("/", view, h.ListByStatus)
	g.Get("/:id", view, h.Get)
	g.Patch("/:id/transfer", middleware.RequirePermission("admissions.update"), h.Transfer)
	g.Patch("/:id/discharge", middleware.RequirePermission("admissions.discharge"), h.Discharge)
}
