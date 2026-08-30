package auth

import (
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/limiter"

	apperrors "emr-backend/pkg/errors"
)

// loginRateLimit caps password guesses per client IP. Nothing else in the
// stack slows an attacker down: bcrypt makes each attempt cost the server
// more than the caller, and a failed login only writes an audit row.
func loginRateLimit() fiber.Handler {
	return limiter.New(limiter.Config{
		Max:        10,
		Expiration: time.Minute,
		KeyGenerator: func(c *fiber.Ctx) string {
			return c.IP()
		},
		LimitReached: func(c *fiber.Ctx) error {
			return apperrors.TooManyRequests("too many attempts, try again shortly")
		},
	})
}

func RegisterRoutes(router fiber.Router, h *Handler) {
	g := router.Group("/auth")
	g.Post("/login", loginRateLimit(), h.Login)
	g.Post("/refresh", loginRateLimit(), h.Refresh)
	g.Post("/logout", h.Logout)
}
