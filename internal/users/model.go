package users

import "time"

type Status string

const (
	StatusActive    Status = "active"
	StatusInactive  Status = "inactive"
	StatusSuspended Status = "suspended"
)

// User is the persistence model. PasswordHash is deliberately excluded from
// JSON via db-only usage — handlers must map to a DTO before responding.
type User struct {
	ID           uint64     `db:"id"`
	Username     string     `db:"username"`
	Email        *string    `db:"email"`
	PasswordHash string     `db:"password_hash"`
	FullName     string     `db:"full_name"`
	Phone        *string    `db:"phone"`
	Status       Status     `db:"status"`
	LastLoginAt  *time.Time `db:"last_login_at"`
	CreatedAt    time.Time  `db:"created_at"`
	UpdatedAt    time.Time  `db:"updated_at"`
}
