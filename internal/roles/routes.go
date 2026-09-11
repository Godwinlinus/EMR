package roles

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

// Auth is attached per-route, not via Group("", auth) — an empty prefix
// would leak it onto every route registered after this on the shared router.
func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	auth := middleware.RequireAuth(jwtSecret)
	view := middleware.RequirePermission("roles.view")
	router.Get("/roles", auth, view, h.ListRoles)
	router.Get("/permissions", auth, view, h.ListPermissions)
}
