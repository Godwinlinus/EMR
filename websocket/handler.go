package websocket

import (
	"strings"

	"github.com/gofiber/fiber/v2"
	ws "github.com/gofiber/websocket/v2"

	apperrors "emr-backend/pkg/errors"
	"emr-backend/pkg/jwtauth"
)

const localsUserID = "ws_user_id"

// authenticate mirrors middleware.RequireAuth, but a browser's native
// WebSocket API cannot set an Authorization header on the upgrade request,
// so the access token travels as a query parameter instead: /ws?token=...
// (an Authorization header is still honored too, for non-browser clients
// that can set one, e.g. Postman's WebSocket request type).
func authenticate(jwtSecret string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		if !ws.IsWebSocketUpgrade(c) {
			return fiber.ErrUpgradeRequired
		}

		token := c.Query("token")
		if token == "" {
			if header := c.Get("Authorization"); strings.HasPrefix(header, "Bearer ") {
				token = strings.TrimPrefix(header, "Bearer ")
			}
		}
		if token == "" {
			return apperrors.Unauthorized("missing access token")
		}

		claims, err := jwtauth.ParseAccessToken(jwtSecret, token)
		if err != nil {
			return apperrors.Unauthorized("invalid or expired token")
		}

		c.Locals(localsUserID, claims.UserID)
		return c.Next()
	}
}

// connectionHandler upgrades the request and registers the connection in
// hub for the lifetime of the socket. This channel is push-only from the
// server's side — any message the client sends is read only to detect
// disconnects, never routed anywhere.
func connectionHandler(hub *Hub) fiber.Handler {
	return ws.New(func(c *ws.Conn) {
		userID, _ := c.Locals(localsUserID).(uint64)

		hub.Register(userID, c)
		defer func() {
			hub.Unregister(userID, c)
			c.Close()
		}()

		for {
			if _, _, err := c.ReadMessage(); err != nil {
				return
			}
		}
	})
}

// RegisterRoutes wires GET /ws onto router (expected to be the /api/v1
// group, so the client connects to /api/v1/ws?token=<access_token>).
func RegisterRoutes(router fiber.Router, hub *Hub, jwtSecret string) {
	router.Use("/ws", authenticate(jwtSecret))
	router.Get("/ws", connectionHandler(hub))
}
