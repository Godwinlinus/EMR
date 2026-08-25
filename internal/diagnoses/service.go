package diagnoses

import (
	"context"
	"strconv"

	"emr-backend/internal/audit"
)

type Service struct {
	repo  *Repository
	audit *audit.Service
}

func NewService(repo *Repository, auditSvc *audit.Service) *Service {
	return &Service{repo: repo, audit: auditSvc}
}

func (s *Service) Create(ctx context.Context, actorID uint64, in CreateInput, ip string) (*Diagnosis, error) {
	d := &Diagnosis{
		PatientID:     in.PatientID,
		EncounterID:   in.EncounterID,
		ProviderID:    in.ProviderID,
		DiagnosisType: Type(in.DiagnosisType),
		Description:   in.Description,
	}
	if in.Code != "" {
		d.Code = &in.Code
	}
	if in.Notes != "" {
		d.Notes = &in.Notes
	}

	created, err := s.repo.Create(ctx, d)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionCreate, Module: "DIAGNOSES",
		EntityType: "diagnosis", EntityID: strconv.FormatUint(created.ID, 10),
		NewData: ToResponse(created), IPAddress: ip,
	})

	return created, nil
}

func (s *Service) ListByEncounter(ctx context.Context, encounterID uint64) ([]Diagnosis, error) {
	return s.repo.ListByEncounter(ctx, encounterID)
}

func (s *Service) ListByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Diagnosis, int64, error) {
	return s.repo.ListByPatient(ctx, patientID, limit, offset)
}
