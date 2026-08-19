package notifications

import (
	"encoding/json"
	"time"
)

type Response struct {
	ID        uint64          `json:"id"`
	Type      string          `json:"type"`
	Title     string          `json:"title"`
	Message   string          `json:"message"`
	Data      json.RawMessage `json:"data,omitempty"`
	Read      bool            `json:"read"`
	CreatedAt time.Time       `json:"created_at"`
}

func ToResponse(n *Notification) Response {
	resp := Response{
		ID: n.ID, Type: n.Type, Title: n.Title, Message: n.Message,
		Read: n.ReadAt != nil, CreatedAt: n.CreatedAt,
	}
	if n.Data != nil {
		resp.Data = json.RawMessage(*n.Data)
	}
	return resp
}
