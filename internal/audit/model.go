package audit

type Action string

const (
	ActionCreate         Action = "CREATE"
	ActionUpdate         Action = "UPDATE"
	ActionDelete         Action = "DELETE"
	ActionLogin          Action = "LOGIN"
	ActionLoginFailed    Action = "LOGIN_FAILED"
	ActionLogout         Action = "LOGOUT"
	ActionPasswordChange Action = "PASSWORD_CHANGE"
	// ActionTokenReuse records a replayed refresh token — treated as theft.
	ActionTokenReuse Action = "TOKEN_REUSE"
)

// Entry is what callers build; Log/LogTx handle serialization and insertion.
type Entry struct {
	UserID     *uint64
	Action     Action
	Module     string
	EntityType string
	EntityID   string
	OldData    interface{}
	NewData    interface{}
	IPAddress  string
}
