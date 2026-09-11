// Package idempotency implements the Idempotency-Key header, replaying the
// original response instead of re-running a retried write.
package idempotency

import "time"

type Status string

const (
	StatusInProgress Status = "in_progress"
	StatusCompleted  Status = "completed"
)

type Record struct {
	ID             uint64    `db:"id"`
	IdempotencyKey string    `db:"idempotency_key"`
	UserID         uint64    `db:"user_id"`
	Method         string    `db:"method"`
	Path           string    `db:"path"`
	RequestHash    string    `db:"request_hash"`
	Status         Status    `db:"status"`
	ResponseStatus *int      `db:"response_status"`
	ResponseBody   *string   `db:"response_body"`
	CreatedAt      time.Time `db:"created_at"`
	UpdatedAt      time.Time `db:"updated_at"`
}
