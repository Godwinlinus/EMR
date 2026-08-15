package middleware

import (
	"net/http/httptest"
	"testing"

	"github.com/gofiber/fiber/v2"
)

func newTestApp(permissions []string, guard fiber.Handler) *fiber.App {
	app := fiber.New(fiber.Config{
		ErrorHandler: func(c *fiber.Ctx, err error) error {
			// Mirrors the real error handler closely enough for tests:
			// AppErrors carry their own status via statusFor in production;
			// here we just need a non-2xx response to assert against.
			return c.Status(fiber.StatusForbidden).SendString(err.Error())
		},
	})
	// The guard (RequirePermission/RequireAnyPermission) is never the last
	// handler in a real route — it's followed by the actual endpoint
	// handler. A trailing 200 here plays that role so success is
	// observable: calling c.Next() past the true last handler would
	// otherwise fall through to Fiber's default 404.
	app.Get("/", func(c *fiber.Ctx) error {
		c.Locals(LocalsPermissions, permissions)
		return c.Next()
	}, guard, func(c *fiber.Ctx) error {
		return c.SendStatus(fiber.StatusOK)
	})
	return app
}

func TestRequirePermissionAllowsHolder(t *testing.T) {
	app := newTestApp([]string{"patients.view"}, RequirePermission("patients.view"))
	req := httptest.NewRequest("GET", "/", nil)
	resp, err := app.Test(req)
	if err != nil {
		t.Fatalf("app.Test() error = %v", err)
	}
	if resp.StatusCode != fiber.StatusOK {
		t.Errorf("status = %d, want %d", resp.StatusCode, fiber.StatusOK)
	}
}

func TestRequirePermissionRejectsNonHolder(t *testing.T) {
	app := newTestApp([]string{"patients.view"}, RequirePermission("patients.delete"))
	req := httptest.NewRequest("GET", "/", nil)
	resp, err := app.Test(req)
	if err != nil {
		t.Fatalf("app.Test() error = %v", err)
	}
	if resp.StatusCode != fiber.StatusForbidden {
		t.Errorf("status = %d, want %d", resp.StatusCode, fiber.StatusForbidden)
	}
}

func TestRequireAnyPermission(t *testing.T) {
	app := newTestApp([]string{"billing.payment.create"}, RequireAnyPermission("billing.invoice.create", "billing.payment.create"))
	req := httptest.NewRequest("GET", "/", nil)
	resp, err := app.Test(req)
	if err != nil {
		t.Fatalf("app.Test() error = %v", err)
	}
	if resp.StatusCode != fiber.StatusOK {
		t.Errorf("status = %d, want %d", resp.StatusCode, fiber.StatusOK)
	}
}
