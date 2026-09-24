package notifications

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

// RegisterRoutes: unlike other modules, no dedicated permission — always
// scoped to the caller's own notifications, so auth alone is the gate.
func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	auth := middleware.RequireAuth(jwtSecret)

	g := router.Group("/notifications", auth)
	g.Get("/", h.List)
	g.Patch("/read-all", h.MarkAllRead)
	g.Patch("/:id/read", h.MarkRead)
}
