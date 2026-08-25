package middleware

import (
	"github.com/gofiber/fiber/v2"

	apperrors "emr-backend/pkg/errors"
)

// RequirePermission enforces that the authenticated caller's token carries
// the given permission. Must run after RequireAuth. Permissions are
// granular (e.g. "patients.create") per spec section 11 — never gate on
// role name alone in a handler.
func RequirePermission(permission string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		for _, p := range CurrentPermissions(c) {
			if p == permission {
				return c.Next()
			}
		}
		return apperrors.Forbidden("you do not have permission to perform this action")
	}
}

// RequireAnyPermission passes if the caller holds at least one of the given permissions.
func RequireAnyPermission(permissions ...string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		held := make(map[string]struct{})
		for _, p := range CurrentPermissions(c) {
			held[p] = struct{}{}
		}
		for _, p := range permissions {
			if _, ok := held[p]; ok {
				return c.Next()
			}
		}
		return apperrors.Forbidden("you do not have permission to perform this action")
	}
}
