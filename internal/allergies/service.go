package allergies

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

func (s *Service) Create(ctx context.Context, actorID uint64, in CreateInput, ip string) (*Allergy, error) {
	a := &Allergy{
		PatientID: in.PatientID,
		Allergen:  in.Allergen,
		CreatedBy: actorID,
	}
	if in.Reaction != "" {
		a.Reaction = &in.Reaction
	}
	if in.Severity != "" {
		sev := Severity(in.Severity)
		a.Severity = &sev
	}
	if in.Notes != "" {
		a.Notes = &in.Notes
	}

	created, err := s.repo.Create(ctx, a)
	if err != nil {
		return nil, err
	}

	// Allergies are safety-critical, so every create is audited unconditionally.
	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionCreate, Module: "ALLERGIES",
		EntityType: "allergy", EntityID: strconv.FormatUint(created.ID, 10),
		NewData: ToResponse(created), IPAddress: ip,
	})

	return created, nil
}

func (s *Service) ListByPatient(ctx context.Context, patientID uint64, includeArchived bool) ([]Allergy, error) {
	return s.repo.ListByPatient(ctx, patientID, includeArchived)
}

func (s *Service) Archive(ctx context.Context, actorID, id uint64, reason, ip string) error {
	if err := s.repo.Archive(ctx, id, actorID, reason); err != nil {
		return err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionUpdate, Module: "ALLERGIES",
		EntityType: "allergy", EntityID: strconv.FormatUint(id, 10),
		NewData: map[string]string{"status": "archived", "reason": reason}, IPAddress: ip,
	})

	return nil
}
