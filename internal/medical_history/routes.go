package medicalhistory

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	auth := middleware.RequireAuth(jwtSecret)

	router.Get("/patients/:patientId/medical-history", auth, middleware.RequirePermission("medical_history.view"), h.ListByPatient)

	g := router.Group("/medical-history", auth)
	g.Post("/", middleware.RequirePermission("medical_history.create"), h.Create)
	g.Patch("/:id/status", middleware.RequirePermission("medical_history.create"), h.SetStatus)
}
