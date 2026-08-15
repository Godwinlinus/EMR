package encounters

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	auth := middleware.RequireAuth(jwtSecret)

	router.Get("/patients/:patientId/encounters", auth, middleware.RequirePermission("encounters.view"), h.ListByPatient)

	g := router.Group("/encounters", auth)
	g.Post("/", middleware.RequirePermission("encounters.create"), h.Create)
	g.Get("/:id", middleware.RequirePermission("encounters.view"), h.Get)
	g.Put("/:id", middleware.RequirePermission("encounters.update"), h.Update)
}
