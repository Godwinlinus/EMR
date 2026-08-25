package notifications

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

// RegisterRoutes wires the notification-history REST endpoints. Unlike
// every other module, these carry no dedicated permission — they are
// always scoped to the caller's own notifications (see Handler.List), so
// authentication alone is the right gate.
func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	auth := middleware.RequireAuth(jwtSecret)

	g := router.Group("/notifications", auth)
	g.Get("/", h.List)
	g.Patch("/read-all", h.MarkAllRead)
	g.Patch("/:id/read", h.MarkRead)
}
