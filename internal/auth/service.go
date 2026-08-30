package auth

import (
	"context"
	"strconv"
	"time"

	"emr-backend/internal/audit"
	"emr-backend/internal/users"
	apperrors "emr-backend/pkg/errors"
	"emr-backend/pkg/hash"
)

type Service struct {
	repo         *Repository
	usersRepo    *users.Repository
	audit        *audit.Service
	jwtSecret    string
	accessExpiry time.Duration
	refreshTTL   time.Duration
}

func NewService(repo *Repository, usersRepo *users.Repository, auditSvc *audit.Service, jwtSecret string, accessExpiry, refreshTTL time.Duration) *Service {
	return &Service{
		repo:         repo,
		usersRepo:    usersRepo,
		audit:        auditSvc,
		jwtSecret:    jwtSecret,
		accessExpiry: accessExpiry,
		refreshTTL:   refreshTTL,
	}
}

func (s *Service) Login(ctx context.Context, username, password, userAgent, ip string) (*TokenPair, error) {
	user, err := s.usersRepo.FindByUsername(ctx, username)
	if err != nil {
		// Same generic message whether the username doesn't exist or the
		// password is wrong, so login can't be used to enumerate accounts.
		s.audit.Log(ctx, audit.Entry{Action: audit.ActionLoginFailed, Module: "AUTH", EntityType: "username", EntityID: username, IPAddress: ip})
		return nil, apperrors.Unauthorized("invalid username or password")
	}

	if user.Status != users.StatusActive {
		s.audit.Log(ctx, audit.Entry{UserID: &user.ID, Action: audit.ActionLoginFailed, Module: "AUTH", EntityType: "user", EntityID: idStr(user.ID), IPAddress: ip})
		// Same 401 as a bad password. A distinct "account is not active"
		// reply confirms the username exists, which is exactly the account
		// enumeration the generic message above is there to prevent.
		return nil, apperrors.Unauthorized("invalid username or password")
	}

	if !hash.VerifyPassword(user.PasswordHash, password) {
		s.audit.Log(ctx, audit.Entry{UserID: &user.ID, Action: audit.ActionLoginFailed, Module: "AUTH", EntityType: "user", EntityID: idStr(user.ID), IPAddress: ip})
		return nil, apperrors.Unauthorized("invalid username or password")
	}

	roles, permissions, err := s.usersRepo.RolesAndPermissions(ctx, user.ID)
	if err != nil {
		return nil, err
	}

	pair, err := s.issueTokenPair(ctx, user.ID, user.Username, roles, permissions, userAgent, ip)
	if err != nil {
		return nil, err
	}

	_ = s.usersRepo.UpdateLastLogin(ctx, user.ID)
	s.audit.Log(ctx, audit.Entry{UserID: &user.ID, Action: audit.ActionLogin, Module: "AUTH", EntityType: "user", EntityID: idStr(user.ID), IPAddress: ip})

	return pair, nil
}

func (s *Service) Refresh(ctx context.Context, refreshToken, userAgent, ip string) (*TokenPair, error) {
	tokenHash := hashToken(refreshToken)

	// Reuse detection. Rotation alone only makes a stolen token single-use;
	// without this, whichever party refreshes first silently takes over the
	// chain and the victim just sees an ordinary 401. A presented token that
	// exists but is already revoked means someone replayed it, so we drop
	// every session for that user and force a real login.
	if known, err := s.repo.FindByHash(ctx, tokenHash); err != nil {
		return nil, err
	} else if known != nil && known.RevokedAt != nil {
		if err := s.repo.RevokeAllForUser(ctx, known.UserID); err != nil {
			return nil, err
		}
		s.audit.Log(ctx, audit.Entry{
			UserID:     &known.UserID,
			Action:     audit.ActionTokenReuse,
			Module:     "AUTH",
			EntityType: "user",
			EntityID:   idStr(known.UserID),
			IPAddress:  ip,
		})
		return nil, apperrors.Unauthorized("session revoked, please sign in again")
	}

	session, err := s.repo.FindActiveByHash(ctx, tokenHash)
	if err != nil {
		return nil, err
	}

	user, err := s.usersRepo.FindByID(ctx, session.UserID)
	if err != nil {
		return nil, apperrors.Unauthorized("invalid session")
	}
	if user.Status != users.StatusActive {
		return nil, apperrors.Forbidden("account is not active")
	}

	// Rotate: revoke the presented refresh token so it can't be replayed,
	// then issue a fresh pair.
	if err := s.repo.Revoke(ctx, session.ID); err != nil {
		return nil, err
	}

	roles, permissions, err := s.usersRepo.RolesAndPermissions(ctx, user.ID)
	if err != nil {
		return nil, err
	}

	return s.issueTokenPair(ctx, user.ID, user.Username, roles, permissions, userAgent, ip)
}

func (s *Service) Logout(ctx context.Context, refreshToken, ip string) error {
	tokenHash := hashToken(refreshToken)

	// Look the session up first purely so the audit entry can identify who
	// logged out; the revoke itself would succeed even for an unknown hash.
	var userID *uint64
	if session, err := s.repo.FindActiveByHash(ctx, tokenHash); err == nil {
		userID = &session.UserID
	}

	if err := s.repo.RevokeByHash(ctx, tokenHash); err != nil {
		return err
	}
	s.audit.Log(ctx, audit.Entry{UserID: userID, Action: audit.ActionLogout, Module: "AUTH", IPAddress: ip})
	return nil
}

func (s *Service) issueTokenPair(ctx context.Context, userID uint64, username string, roles, permissions []string, userAgent, ip string) (*TokenPair, error) {
	accessToken, err := generateAccessToken(s.jwtSecret, s.accessExpiry, userID, username, roles, permissions)
	if err != nil {
		return nil, apperrors.Internal("failed to generate access token", err)
	}

	rawRefresh, refreshHash, err := generateRefreshToken()
	if err != nil {
		return nil, apperrors.Internal("failed to generate refresh token", err)
	}

	expiresAt := time.Now().Add(s.refreshTTL)
	if err := s.repo.CreateSession(ctx, userID, refreshHash, userAgent, ip, expiresAt); err != nil {
		return nil, err
	}

	return &TokenPair{
		AccessToken:  accessToken,
		RefreshToken: rawRefresh,
		ExpiresIn:    int64(s.accessExpiry.Seconds()),
	}, nil
}

func idStr(id uint64) string {
	return strconv.FormatUint(id, 10)
}
