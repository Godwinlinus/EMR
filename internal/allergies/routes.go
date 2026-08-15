package allergies

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	auth := middleware.RequireAuth(jwtSecret)

	router.Get("/patients/:patientId/allergies", auth, middleware.RequirePermission("allergies.view"), h.ListByPatient)

	g := router.Group("/allergies", auth)
	g.Post("/", middleware.RequirePermission("allergies.create"), h.Create)
	g.Patch("/:id/archive", middleware.RequirePermission("allergies.archive"), h.Archive)
}
