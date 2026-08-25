package middleware

import (
	"strconv"
	"strings"

	"github.com/gofiber/fiber/v2"

	apperrors "emr-backend/pkg/errors"
	"emr-backend/pkg/jwtauth"
)

const (
	LocalsUserID      = "user_id"
	LocalsUsername    = "username"
	LocalsRoles       = "roles"
	LocalsPermissions = "permissions"
)

// RequireAuth validates the bearer access token and populates request
// locals with the caller's identity and permission set. Every protected
// route depends on this running first — authorization is always enforced
// server-side, never trusting anything the frontend claims (spec section 11).
func RequireAuth(jwtSecret string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		header := c.Get("Authorization")
		if header == "" || !strings.HasPrefix(header, "Bearer ") {
			return apperrors.Unauthorized("missing or invalid authorization header")
		}

		tokenString := strings.TrimPrefix(header, "Bearer ")
		claims, err := jwtauth.ParseAccessToken(jwtSecret, tokenString)
		if err != nil {
			return apperrors.Unauthorized("invalid or expired token")
		}

		c.Locals(LocalsUserID, strconv.FormatUint(claims.UserID, 10))
		c.Locals(LocalsUsername, claims.Username)
		c.Locals(LocalsRoles, claims.Roles)
		c.Locals(LocalsPermissions, claims.Permissions)

		return c.Next()
	}
}

func CurrentUserID(c *fiber.Ctx) uint64 {
	s, _ := c.Locals(LocalsUserID).(string)
	id, _ := strconv.ParseUint(s, 10, 64)
	return id
}

func CurrentPermissions(c *fiber.Ctx) []string {
	perms, _ := c.Locals(LocalsPermissions).([]string)
	return perms
}

func CurrentRoles(c *fiber.Ctx) []string {
	roles, _ := c.Locals(LocalsRoles).([]string)
	return roles
}
