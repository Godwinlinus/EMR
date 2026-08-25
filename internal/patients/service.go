package patients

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

// Create checks for likely duplicates first (unless the caller already
// confirmed via Force), then registers the patient transactionally.
// Returns (nil, duplicates, nil) when unconfirmed duplicates are found —
// callers must not treat that as an error, just as "needs confirmation".
func (s *Service) Create(ctx context.Context, actorID uint64, in CreateInput, ip string) (*Patient, []DuplicateCandidate, error) {
	dob, err := time.Parse("2006-01-02", in.DateOfBirth)
	if err != nil {
		return nil, nil, apperrors.Validation("invalid date of birth", map[string]string{"date_of_birth": "must be in YYYY-MM-DD format"})
	}
	if dob.After(time.Now()) {
		return nil, nil, apperrors.Validation("invalid date of birth", map[string]string{"date_of_birth": "cannot be in the future"})
	}

	if !in.Force {
		duplicates, err := s.repo.FindDuplicates(ctx, in.FirstName, in.LastName, in.DateOfBirth, in.Phone)
		if err != nil {
			return nil, nil, err
		}
		if len(duplicates) > 0 {
			return nil, duplicates, nil
		}
	}

	p := &Patient{
		FirstName:   in.FirstName,
		MiddleName:  optionalString(in.MiddleName),
		LastName:    in.LastName,
		DateOfBirth: dob,
		Gender:      in.Gender,
		Phone:       optionalString(in.Phone),
		Email:       optionalString(in.Email),
		AddressLine: optionalString(in.AddressLine),
		State:       optionalString(in.State),
		LGA:         optionalString(in.LGA),
		BloodGroup:  optionalString(in.BloodGroup),
		Genotype:    optionalString(in.Genotype),
		Occupation:  optionalString(in.Occupation),

		EmergencyContactName:         optionalString(in.EmergencyContactName),
		EmergencyContactRelationship: optionalString(in.EmergencyContactRelationship),
		EmergencyContactPhone:        optionalString(in.EmergencyContactPhone),

		NextOfKinName:         optionalString(in.NextOfKinName),
		NextOfKinRelationship: optionalString(in.NextOfKinRelationship),
		NextOfKinPhone:        optionalString(in.NextOfKinPhone),

		HMOProvider: optionalString(in.HMOProvider),
		HMONumber:   optionalString(in.HMONumber),

		CreatedBy: actorID,
	}
	if in.MaritalStatus != "" {
		ms := MaritalStatus(in.MaritalStatus)
		p.MaritalStatus = &ms
	}

	created, err := s.repo.Create(ctx, p, in.Identifiers)
	if err != nil {
		return nil, nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID:     &actorID,
		Action:     audit.ActionCreate,
		Module:     "PATIENTS",
		EntityType: "patient",
		EntityID:   created.PatientNumber,
		NewData:    ToResponse(created, nil),
		IPAddress:  ip,
	})

	return created, nil, nil
}

func (s *Service) Get(ctx context.Context, id uint64) (*Patient, []Identifier, error) {
	p, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, nil, err
	}
	identifiers, err := s.repo.Identifiers(ctx, id)
	if err != nil {
		return nil, nil, err
	}
	return p, identifiers, nil
}

func (s *Service) Search(ctx context.Context, query string, includeArchived bool, limit, offset int) ([]Patient, int64, error) {
	return s.repo.Search(ctx, query, includeArchived, limit, offset)
}

func (s *Service) Update(ctx context.Context, actorID, id uint64, in UpdateInput, ip string) (*Patient, error) {
	before, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, err
	}

	p := &Patient{
		Phone:       optionalString(in.Phone),
		Email:       optionalString(in.Email),
		AddressLine: optionalString(in.AddressLine),
		State:       optionalString(in.State),
		LGA:         optionalString(in.LGA),
		BloodGroup:  optionalString(in.BloodGroup),
		Genotype:    optionalString(in.Genotype),
		Occupation:  optionalString(in.Occupation),

		EmergencyContactName:         optionalString(in.EmergencyContactName),
		EmergencyContactRelationship: optionalString(in.EmergencyContactRelationship),
		EmergencyContactPhone:        optionalString(in.EmergencyContactPhone),

		NextOfKinName:         optionalString(in.NextOfKinName),
		NextOfKinRelationship: optionalString(in.NextOfKinRelationship),
		NextOfKinPhone:        optionalString(in.NextOfKinPhone),

		HMOProvider: optionalString(in.HMOProvider),
		HMONumber:   optionalString(in.HMONumber),
	}
	if in.MaritalStatus != "" {
		ms := MaritalStatus(in.MaritalStatus)
		p.MaritalStatus = &ms
	}

	if err := s.repo.Update(ctx, id, p, actorID); err != nil {
		return nil, err
	}

	after, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID:     &actorID,
		Action:     audit.ActionUpdate,
		Module:     "PATIENTS",
		EntityType: "patient",
		EntityID:   after.PatientNumber,
		OldData:    ToResponse(before, nil),
		NewData:    ToResponse(after, nil),
		IPAddress:  ip,
	})

	return after, nil
}

func (s *Service) Archive(ctx context.Context, actorID, id uint64, reason, ip string) error {
	if err := s.repo.Archive(ctx, id, actorID, reason); err != nil {
		return err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID:     &actorID,
		Action:     audit.ActionUpdate,
		Module:     "PATIENTS",
		EntityType: "patient",
		EntityID:   strconv.FormatUint(id, 10),
		NewData:    map[string]string{"status": "archived", "reason": reason},
		IPAddress:  ip,
	})

	return nil
}

func optionalString(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}
