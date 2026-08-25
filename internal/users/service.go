package users

import (
	"context"
	"strconv"

	"emr-backend/internal/audit"
	apperrors "emr-backend/pkg/errors"
	"emr-backend/pkg/hash"
)

type Service struct {
	repo  *Repository
	audit *audit.Service
}

func NewService(repo *Repository, auditSvc *audit.Service) *Service {
	return &Service{repo: repo, audit: auditSvc}
}

func (s *Service) Create(ctx context.Context, actorID uint64, in CreateInput, ip string) (*User, error) {
	hashed, err := hash.Password(in.Password)
	if err != nil {
		return nil, apperrors.Internal("failed to hash password", err)
	}

	var email *string
	if in.Email != "" {
		email = &in.Email
	}
	var phone *string
	if in.Phone != "" {
		phone = &in.Phone
	}

	u := &User{
		Username:     in.Username,
		Email:        email,
		PasswordHash: hashed,
		FullName:     in.FullName,
		Phone:        phone,
	}

	created, err := s.repo.Create(ctx, u, in.RoleIDs)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID:     &actorID,
		Action:     audit.ActionCreate,
		Module:     "USERS",
		EntityType: "user",
		EntityID:   strconv.FormatUint(created.ID, 10),
		NewData:    ToResponse(created),
		IPAddress:  ip,
	})

	return created, nil
}

func (s *Service) Get(ctx context.Context, id uint64) (*User, error) {
	return s.repo.FindByID(ctx, id)
}

func (s *Service) List(ctx context.Context, limit, offset int) ([]User, int64, error) {
	return s.repo.List(ctx, limit, offset)
}

func (s *Service) SetStatus(ctx context.Context, actorID, id uint64, status Status, ip string) error {
	if err := s.repo.UpdateStatus(ctx, id, status); err != nil {
		return err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID:     &actorID,
		Action:     audit.ActionUpdate,
		Module:     "USERS",
		EntityType: "user",
		EntityID:   strconv.FormatUint(id, 10),
		NewData:    map[string]string{"status": string(status)},
		IPAddress:  ip,
	})

	return nil
}
