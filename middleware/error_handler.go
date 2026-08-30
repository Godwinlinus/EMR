package middleware

import (
	"errors"

	"github.com/gofiber/fiber/v2"
	"github.com/rs/zerolog"

	apperrors "emr-backend/pkg/errors"
)

// NewErrorHandler builds the Fiber-level fallback that translates any error
// returned from a handler into the standard response envelope, mapping
// typed AppErrors to their HTTP status (spec section 28) and never leaking
// internal error detail to the client.
func NewErrorHandler(log zerolog.Logger) fiber.ErrorHandler {
	return func(c *fiber.Ctx, err error) error {
		var appErr *apperrors.AppError
		if errors.As(err, &appErr) {
			status, message := statusFor(appErr)
			if appErr.Kind == apperrors.KindInternal || appErr.Kind == apperrors.KindDatabase {
				log.Error().
					Str("request_id", GetRequestID(c)).
					Str("path", c.Path()).
					Err(appErr.Unwrap()).
					Msg(string(appErr.Kind))
			}
			return c.Status(status).JSON(fiber.Map{
				"success": false,
				"message": message,
				"errors":  appErr.Fields,
			})
		}

		var fiberErr *fiber.Error
		if errors.As(err, &fiberErr) {
			return c.Status(fiberErr.Code).JSON(fiber.Map{
				"success": false,
				"message": fiberErr.Message,
			})
		}

		log.Error().
			Str("request_id", GetRequestID(c)).
			Str("path", c.Path()).
			Err(err).
			Msg("unhandled error")

		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"success": false,
			"message": "Internal server error",
		})
	}
}

func statusFor(appErr *apperrors.AppError) (int, string) {
	switch appErr.Kind {
	case apperrors.KindNotFound:
		return fiber.StatusNotFound, appErr.Message
	case apperrors.KindUnauthorized:
		return fiber.StatusUnauthorized, appErr.Message
	case apperrors.KindForbidden:
		return fiber.StatusForbidden, appErr.Message
	case apperrors.KindRateLimited:
		return fiber.StatusTooManyRequests, appErr.Message
	case apperrors.KindValidation:
		return fiber.StatusBadRequest, appErr.Message
	case apperrors.KindConflict:
		return fiber.StatusConflict, appErr.Message
	case apperrors.KindDatabase, apperrors.KindInternal:
		return fiber.StatusInternalServerError, "Internal server error"
	default:
		return fiber.StatusInternalServerError, "Internal server error"
	}
}
