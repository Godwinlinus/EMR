package roles

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

// RegisterRoutes attaches auth per-route rather than via router.Group, since
// an empty-prefix group (Group("", auth)) matches every path under router —
// that would leak this auth middleware onto every route registered after
// it on the shared /api/v1 router, not just /roles and /permissions.
func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	auth := middleware.RequireAuth(jwtSecret)
	view := middleware.RequirePermission("roles.view")
	router.Get("/roles", auth, view, h.ListRoles)
	router.Get("/permissions", auth, view, h.ListPermissions)
}
