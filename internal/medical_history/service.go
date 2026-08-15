package medicalhistory

import (
	"context"
	"strconv"
	"time"

	"emr-backend/internal/audit"
	apperrors "emr-backend/pkg/errors"
)

type Service struct {
	repo  *Repository
	audit *audit.Service
}

func NewService(repo *Repository, auditSvc *audit.Service) *Service {
	return &Service{repo: repo, audit: auditSvc}
}

func (s *Service) Create(ctx context.Context, actorID uint64, in CreateInput, ip string) (*Entry, error) {
	e := &Entry{
		PatientID:     in.PatientID,
		ConditionName: in.ConditionName,
		CreatedBy:     actorID,
	}
	if in.Notes != "" {
		e.Notes = &in.Notes
	}
	if in.DiagnosedDate != "" {
		d, err := time.Parse("2006-01-02", in.DiagnosedDate)
		if err != nil {
			return nil, apperrors.Validation("invalid diagnosed date", map[string]string{"diagnosed_date": "must be in YYYY-MM-DD format"})
		}
		e.DiagnosedDate = &d
	}

	created, err := s.repo.Create(ctx, e)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionCreate, Module: "MEDICAL_HISTORY",
		EntityType: "medical_history", EntityID: strconv.FormatUint(created.ID, 10),
		NewData: ToResponse(created), IPAddress: ip,
	})

	return created, nil
}

func (s *Service) ListByPatient(ctx context.Context, patientID uint64) ([]Entry, error) {
	return s.repo.ListByPatient(ctx, patientID)
}

func (s *Service) SetStatus(ctx context.Context, actorID, id uint64, in StatusInput, ip string) error {
	if err := s.repo.SetStatus(ctx, id, actorID, in.Status, in.Reason); err != nil {
		return err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionUpdate, Module: "MEDICAL_HISTORY",
		EntityType: "medical_history", EntityID: strconv.FormatUint(id, 10),
		NewData: map[string]string{"status": string(in.Status), "reason": in.Reason}, IPAddress: ip,
	})

	return nil
}
