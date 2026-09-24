package idempotency

import (
	"crypto/sha256"
	"encoding/hex"
	"strings"

	"github.com/gofiber/fiber/v2"

	apperrors "emr-backend/pkg/errors"
	"emr-backend/pkg/jwtauth"
)

const headerName = "Idempotency-Key"

// Middleware is registered once, globally, in cmd/server. It's a no-op for
// any request that doesn't send the header.
func Middleware(svc *Service, jwtSecret string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		switch c.Method() {
		case fiber.MethodGet, fiber.MethodHead, fiber.MethodOptions:
			return c.Next()
		}

		key := c.Get(headerName)
		if key == "" {
			return c.Next()
		}
		if len(key) > 255 {
			return apperrors.Validation("validation failed", map[string]string{"idempotency_key": "must be at most 255 characters"})
		}

		userID := extractUserID(c, jwtSecret)
		method := c.Method()
		path := c.Path()
		hash := hashBody(c.Body())

		result, err := svc.claim(c.Context(), key, userID, method, path, hash)
		if err != nil {
			return err
		}

		if result.replay != nil {
			c.Set("Idempotent-Replay", "true")
			status := fiber.StatusOK
			if result.replay.ResponseStatus != nil {
				status = *result.replay.ResponseStatus
			}
			body := ""
			if result.replay.ResponseBody != nil {
				body = *result.replay.ResponseBody
			}
			return c.Status(status).Type("json").SendString(body)
		}

		if result.conflict {
			return apperrors.Conflict("a request with this idempotency key is already being processed")
		}

		if handlerErr := c.Next(); handlerErr != nil {
			svc.release(c.Context(), key, userID, method, path)
			return handlerErr
		}

		status := c.Response().StatusCode()
		body := append([]byte(nil), c.Response().Body()...) // copy: fasthttp reuses this buffer
		svc.complete(c.Context(), key, userID, method, path, status, body)

		return nil
	}
}

// extractUserID re-parses the bearer token directly since this middleware
// runs before per-route auth sets middleware.CurrentUserID.
func extractUserID(c *fiber.Ctx, jwtSecret string) uint64 {
	header := c.Get("Authorization")
	if !strings.HasPrefix(header, "Bearer ") {
		return 0
	}
	claims, err := jwtauth.ParseAccessToken(jwtSecret, strings.TrimPrefix(header, "Bearer "))
	if err != nil {
		return 0
	}
	return claims.UserID
}

func hashBody(body []byte) string {
	sum := sha256.Sum256(body)
	return hex.EncodeToString(sum[:])
}
