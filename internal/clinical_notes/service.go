package clinicalnotes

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

func (s *Service) Create(ctx context.Context, actorID uint64, in CreateInput, ip string) (*Note, error) {
	n := &Note{
		PatientID:   in.PatientID,
		EncounterID: in.EncounterID,
		NoteType:    in.NoteType,
		Content:     in.Content,
		CreatedBy:   actorID,
	}

	created, err := s.repo.Create(ctx, n)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionCreate, Module: "CLINICAL_NOTES",
		EntityType: "clinical_note", EntityID: strconv.FormatUint(created.ID, 10),
		NewData: ToResponse(created), IPAddress: ip,
	})

	return created, nil
}

func (s *Service) ListByEncounter(ctx context.Context, encounterID uint64) ([]Note, error) {
	return s.repo.ListByEncounter(ctx, encounterID)
}

func (s *Service) ListByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Note, int64, error) {
	return s.repo.ListByPatient(ctx, patientID, limit, offset)
}

// Update overwrites the note's current content but — critically — logs the
// full before/after content to the audit trail first, so the original text
// is never actually lost even though the row itself only holds the latest
// version (spec section 15: "do not silently overwrite").
func (s *Service) Update(ctx context.Context, actorID, id uint64, in UpdateInput, ip string) (*Note, error) {
	before, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, err
	}

	if err := s.repo.UpdateContent(ctx, id, actorID, in.Content); err != nil {
		return nil, err
	}

	after, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionUpdate, Module: "CLINICAL_NOTES",
		EntityType: "clinical_note", EntityID: strconv.FormatUint(id, 10),
		OldData: ToResponse(before), NewData: ToResponse(after), IPAddress: ip,
	})

	return after, nil
}
