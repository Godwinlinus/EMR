package notifications

import "time"

type Notification struct {
	ID        uint64     `db:"id"`
	UserID    uint64     `db:"user_id"`
	Type      string     `db:"type"`
	Title     string     `db:"title"`
	Message   string     `db:"message"`
	Data      *string    `db:"data"`
	ReadAt    *time.Time `db:"read_at"`
	CreatedAt time.Time  `db:"created_at"`
}
