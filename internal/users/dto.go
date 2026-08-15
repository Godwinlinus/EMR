package users

import "time"

// CreateInput is validated at the handler layer before reaching the service.
type CreateInput struct {
	Username string   `json:"username" validate:"required,min=3,max=100"`
	Email    string   `json:"email" validate:"omitempty,email"`
	Password string   `json:"password" validate:"required,min=8"`
	FullName string   `json:"full_name" validate:"required,min=2,max=255"`
	Phone    string   `json:"phone" validate:"omitempty,max=50"`
	RoleIDs  []uint64 `json:"role_ids" validate:"required,min=1"`
}

// Response is what handlers return to clients — never PasswordHash.
type Response struct {
	ID          uint64     `json:"id"`
	Username    string     `json:"username"`
	Email       *string    `json:"email"`
	FullName    string     `json:"full_name"`
	Phone       *string    `json:"phone"`
	Status      Status     `json:"status"`
	Roles       []string   `json:"roles,omitempty"`
	LastLoginAt *time.Time `json:"last_login_at"`
	CreatedAt   time.Time  `json:"created_at"`
}

func ToResponse(u *User) Response {
	return Response{
		ID:          u.ID,
		Username:    u.Username,
		Email:       u.Email,
		FullName:    u.FullName,
		Phone:       u.Phone,
		Status:      u.Status,
		LastLoginAt: u.LastLoginAt,
		CreatedAt:   u.CreatedAt,
	}
}
