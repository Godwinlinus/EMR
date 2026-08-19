package notifications

import (
	"context"
	"encoding/json"

	"github.com/rs/zerolog"

	"emr-backend/websocket"
)

type Service struct {
	repo *Repository
	hub  *websocket.Hub
	log  zerolog.Logger
}

func NewService(repo *Repository, hub *websocket.Hub, log zerolog.Logger) *Service {
	return &Service{repo: repo, hub: hub, log: log}
}

type wsEnvelope struct {
	Event        string   `json:"event"`
	Notification Response `json:"notification"`
}

// Notify persists a notification for userID and pushes it live if they're
// currently connected. Persistence always happens first — the live push is
// best-effort on top of it, so a notification is never lost just because
// its recipient was offline; they'll see it in GET /notifications later.
//
// A failure here is logged but never returned to the caller — mirrors
// audit.Service.Log: losing a notification must not fail the business
// operation that triggered it (e.g. a lab result was still recorded
// correctly even if notifying the ordering doctor fails).
func (s *Service) Notify(ctx context.Context, userID uint64, typ, title, message string, data interface{}) {
	var raw []byte
	if data != nil {
		b, err := json.Marshal(data)
		if err != nil {
			s.log.Error().Err(err).Str("type", typ).Msg("failed to marshal notification data")
			return
		}
		raw = b
	}

	n, err := s.repo.Create(ctx, userID, typ, title, message, raw)
	if err != nil {
		s.log.Error().Err(err).Str("type", typ).Uint64("user_id", userID).Msg("failed to persist notification")
		return
	}

	s.hub.SendToUser(userID, wsEnvelope{Event: "notification", Notification: ToResponse(n)})
}

// NotifyRole fans the same event out to every active user holding roleName
// — e.g. every PHARMACIST when a prescription is created.
func (s *Service) NotifyRole(ctx context.Context, roleName, typ, title, message string, data interface{}) {
	userIDs, err := s.repo.UserIDsByRole(ctx, roleName)
	if err != nil {
		s.log.Error().Err(err).Str("role", roleName).Msg("failed to resolve role recipients for notification")
		return
	}
	for _, uid := range userIDs {
		s.Notify(ctx, uid, typ, title, message, data)
	}
}

func (s *Service) ListByUser(ctx context.Context, userID uint64, unreadOnly bool, limit, offset int) ([]Notification, int64, error) {
	return s.repo.ListByUser(ctx, userID, unreadOnly, limit, offset)
}

func (s *Service) MarkRead(ctx context.Context, id, userID uint64) error {
	return s.repo.MarkRead(ctx, id, userID)
}

func (s *Service) MarkAllRead(ctx context.Context, userID uint64) error {
	return s.repo.MarkAllRead(ctx, userID)
}
