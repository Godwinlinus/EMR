package encounters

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

func (s *Service) Create(ctx context.Context, actorID uint64, in CreateInput, ip string) (*Encounter, error) {
	e := &Encounter{
		PatientID:     in.PatientID,
		ProviderID:    in.ProviderID,
		EncounterType: in.EncounterType,
		CreatedBy:     actorID,
	}
	if in.ChiefComplaint != "" {
		e.ChiefComplaint = &in.ChiefComplaint
	}

	created, err := s.repo.Create(ctx, e)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionCreate, Module: "ENCOUNTERS",
		EntityType: "encounter", EntityID: strconv.FormatUint(created.ID, 10),
		NewData: ToResponse(created), IPAddress: ip,
	})

	return created, nil
}

func (s *Service) Get(ctx context.Context, id uint64) (*Encounter, error) {
	return s.repo.FindByID(ctx, id)
}

func (s *Service) ListByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Encounter, int64, error) {
	return s.repo.ListByPatient(ctx, patientID, limit, offset)
}

func (s *Service) Update(ctx context.Context, actorID, id uint64, in UpdateInput, ip string) (*Encounter, error) {
	before, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, err
	}

	var status *Status
	if in.Status != "" {
		st := Status(in.Status)
		status = &st
	}
	var chiefComplaint *string
	if in.ChiefComplaint != "" {
		chiefComplaint = &in.ChiefComplaint
	}
	var notes *string
	if in.Notes != "" {
		notes = &in.Notes
	}

	if err := s.repo.Update(ctx, id, status, chiefComplaint, notes); err != nil {
		return nil, err
	}

	after, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionUpdate, Module: "ENCOUNTERS",
		EntityType: "encounter", EntityID: strconv.FormatUint(id, 10),
		OldData: ToResponse(before), NewData: ToResponse(after), IPAddress: ip,
	})

	return after, nil
}
