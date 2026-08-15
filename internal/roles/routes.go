package roles

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	g := router.Group("", middleware.RequireAuth(jwtSecret))
	g.Get("/roles", middleware.RequirePermission("roles.view"), h.ListRoles)
	g.Get("/permissions", middleware.RequirePermission("roles.view"), h.ListPermissions)
}
