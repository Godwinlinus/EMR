// Package response provides the consistent success/error JSON envelope used
// by every handler (spec section 24).
package response

import "github.com/gofiber/fiber/v2"

type Meta struct {
	Page       int   `json:"page,omitempty"`
	Limit      int   `json:"limit,omitempty"`
	Total      int64 `json:"total,omitempty"`
	TotalPages int   `json:"total_pages,omitempty"`
}

type success struct {
	Success bool        `json:"success"`
	Message string      `json:"message"`
	Data    interface{} `json:"data,omitempty"`
	Meta    *Meta       `json:"meta,omitempty"`
}

type failure struct {
	Success bool              `json:"success"`
	Message string            `json:"message"`
	Errors  map[string]string `json:"errors,omitempty"`
}

func OK(c *fiber.Ctx, message string, data interface{}) error {
	return c.Status(fiber.StatusOK).JSON(success{Success: true, Message: message, Data: data})
}

func Created(c *fiber.Ctx, message string, data interface{}) error {
	return c.Status(fiber.StatusCreated).JSON(success{Success: true, Message: message, Data: data})
}

func Paginated(c *fiber.Ctx, message string, data interface{}, meta Meta) error {
	return c.Status(fiber.StatusOK).JSON(success{Success: true, Message: message, Data: data, Meta: &meta})
}

func Error(c *fiber.Ctx, status int, message string, fields map[string]string) error {
	return c.Status(status).JSON(failure{Success: false, Message: message, Errors: fields})
}

// ConflictWithData is for cases like duplicate-patient detection, where a
// 409 response needs to carry structured candidates for the caller to
// review rather than just a message.
func ConflictWithData(c *fiber.Ctx, message string, data interface{}) error {
	return c.Status(fiber.StatusConflict).JSON(success{Success: false, Message: message, Data: data})
}
