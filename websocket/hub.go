// Package websocket implements the real-time delivery side of the EMR's
// notification system: a registry of live client connections keyed by user
// id, so a backend event (a lab result, a new prescription, an admission)
// can be pushed to whichever browser tabs/devices that user currently has
// open. It has no internal/* dependencies, same reasoning as pkg/jwtauth:
// internal/notifications depends on this package to push, so this package
// must not depend back on internal/notifications.
package websocket

import (
	"sync"

	ws "github.com/gofiber/websocket/v2"
	"github.com/rs/zerolog"
)

// Hub is safe for concurrent use. One instance is shared between the /ws
// connection handler and internal/notifications.Service.
type Hub struct {
	mu    sync.RWMutex
	conns map[uint64]map[*ws.Conn]struct{}
	log   zerolog.Logger
}

func NewHub(log zerolog.Logger) *Hub {
	return &Hub{conns: make(map[uint64]map[*ws.Conn]struct{}), log: log}
}

func (h *Hub) Register(userID uint64, conn *ws.Conn) {
	h.mu.Lock()
	defer h.mu.Unlock()
	if h.conns[userID] == nil {
		h.conns[userID] = make(map[*ws.Conn]struct{})
	}
	h.conns[userID][conn] = struct{}{}
}

func (h *Hub) Unregister(userID uint64, conn *ws.Conn) {
	h.mu.Lock()
	defer h.mu.Unlock()
	if set, ok := h.conns[userID]; ok {
		delete(set, conn)
		if len(set) == 0 {
			delete(h.conns, userID)
		}
	}
}

// SendToUser pushes v as JSON to every connection currently open for
// userID. Best-effort: a dead connection is dropped from the registry and
// otherwise ignored — losing a live push is fine because the notification
// is already durable in the database by the time this is called (see
// internal/notifications.Service.Notify, which persists first).
func (h *Hub) SendToUser(userID uint64, v interface{}) {
	h.mu.RLock()
	conns := make([]*ws.Conn, 0, len(h.conns[userID]))
	for c := range h.conns[userID] {
		conns = append(conns, c)
	}
	h.mu.RUnlock()

	for _, c := range conns {
		if err := c.WriteJSON(v); err != nil {
			h.log.Warn().Err(err).Uint64("user_id", userID).Msg("dropping dead websocket connection")
			h.Unregister(userID, c)
			c.Close()
		}
	}
}

// ConnectedUsers reports how many distinct users currently have at least
// one open socket. Observability only.
func (h *Hub) ConnectedUsers() int {
	h.mu.RLock()
	defer h.mu.RUnlock()
	return len(h.conns)
}
