package users

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

// RegisterRoutes wires the user-management endpoints. Every route requires
// authentication; mutating routes additionally require the matching
// granular permission (spec section 11) — RBAC is enforced here in Go, not
// left to the frontend to hide buttons.
func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	g := router.Group("/users", middleware.RequireAuth(jwtSecret))

	g.Get("/", middleware.RequirePermission("users.view"), h.List)
	g.Get("/:id", middleware.RequirePermission("users.view"), h.Get)
	g.Post("/", middleware.RequirePermission("users.create"), h.Create)
	g.Patch("/:id/status", middleware.RequirePermission("users.update"), h.SetStatus)
}
