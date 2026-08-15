package pagination

import (
	"net/http/httptest"
	"testing"

	"github.com/gofiber/fiber/v2"
)

func TestFromQueryDefaultsAndClamping(t *testing.T) {
	app := fiber.New()
	var got Params
	app.Get("/", func(c *fiber.Ctx) error {
		got = FromQuery(c)
		return c.SendStatus(fiber.StatusOK)
	})

	cases := []struct {
		name string
		url  string
		want Params
	}{
		{"defaults", "/", Params{Page: 1, Limit: DefaultLimit, Offset: 0}},
		{"explicit page and limit", "/?page=3&limit=10", Params{Page: 3, Limit: 10, Offset: 20}},
		{"limit clamped to max", "/?limit=9999", Params{Page: 1, Limit: MaxLimit, Offset: 0}},
		{"invalid page falls back to 1", "/?page=0", Params{Page: 1, Limit: DefaultLimit, Offset: 0}},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			req := httptest.NewRequest("GET", tc.url, nil)
			if _, err := app.Test(req); err != nil {
				t.Fatalf("app.Test() error = %v", err)
			}
			if got != tc.want {
				t.Errorf("FromQuery(%s) = %+v, want %+v", tc.url, got, tc.want)
			}
		})
	}
}
