package routes

import (
	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"emr-backend/pkg/response"
)

// registerRoot answers GET / so hitting the API host in a browser reports what
// the service is instead of the bare 404 envelope. The API itself lives under
// /api/v1; nothing functional is served from the root.
func registerRoot(app *fiber.App) {
	app.Get("/", func(c *fiber.Ctx) error {
		return response.OK(c, "EMR API", fiber.Map{
			"service": c.App().Config().AppName,
			"api":     "/api/v1",
			"health":  []string{"/health", "/health/live", "/health/ready"},
		})
	})
}

// registerHealth wires the three health endpoints from spec section 30.
// /health and /health/live report the process is up; /health/ready also
// checks the database, since a Fiber process that can't reach MySQL isn't
// actually able to serve traffic.
func registerHealth(app *fiber.App, db *sqlx.DB) {
	app.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"status": "ok"})
	})

	app.Get("/health/live", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"status": "ok"})
	})

	app.Get("/health/ready", func(c *fiber.Ctx) error {
		if err := db.Ping(); err != nil {
			return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{
				"status": "unavailable",
				"error":  "database unreachable",
			})
		}
		return c.JSON(fiber.Map{"status": "ready"})
	})
}
