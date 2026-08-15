package patients

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	g := router.Group("/patients", middleware.RequireAuth(jwtSecret))

	g.Get("/", middleware.RequirePermission("patients.view"), h.Search)
	g.Get("/:id", middleware.RequirePermission("patients.view"), h.Get)
	g.Post("/", middleware.RequirePermission("patients.create"), h.Create)
	g.Put("/:id", middleware.RequirePermission("patients.update"), h.Update)
	g.Patch("/:id/archive", middleware.RequirePermission("patients.archive"), h.Archive)
}
