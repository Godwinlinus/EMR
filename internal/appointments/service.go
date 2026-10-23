package appointments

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

func parseWindow(startRaw, endRaw string) (time.Time, time.Time, error) {
	start, err := time.Parse(time.RFC3339, startRaw)
	if err != nil {
		return time.Time{}, time.Time{}, apperrors.Validation("invalid scheduled_start", map[string]string{"scheduled_start": "must be RFC3339, e.g. 2026-08-20T09:00:00Z"})
	}
	end, err := time.Parse(time.RFC3339, endRaw)
	if err != nil {
		return time.Time{}, time.Time{}, apperrors.Validation("invalid scheduled_end", map[string]string{"scheduled_end": "must be RFC3339, e.g. 2026-08-20T09:30:00Z"})
	}
	if !end.After(start) {
		return time.Time{}, time.Time{}, apperrors.Validation("invalid appointment window", map[string]string{"scheduled_end": "must be after scheduled_start"})
	}
	return start, end, nil
}

func (s *Service) Create(ctx context.Context, actorID uint64, in CreateInput, ip string) (*Appointment, error) {
	start, end, err := parseWindow(in.ScheduledStart, in.ScheduledEnd)
	if err != nil {
		return nil, err
	}

	a := &Appointment{
		PatientID:       in.PatientID,
		ProviderID:      in.ProviderID,
		AppointmentType: in.AppointmentType,
		ScheduledStart:  start,
		ScheduledEnd:    end,
		CreatedBy:       actorID,
	}
	if in.Reason != "" {
		a.Reason = &in.Reason
	}

	created, err := s.repo.Create(ctx, a)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionCreate, Module: "APPOINTMENTS",
		EntityType: "appointment", EntityID: strconv.FormatUint(created.ID, 10),
		NewData: ToResponse(created), IPAddress: ip,
	})

	return created, nil
}

func (s *Service) Get(ctx context.Context, id uint64) (*Appointment, error) {
	return s.repo.FindByID(ctx, id)
}

func (s *Service) ListByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Appointment, int64, error) {
	return s.repo.ListByPatient(ctx, patientID, limit, offset)
}

func (s *Service) ListAll(ctx context.Context, status *Status, limit, offset int) ([]Appointment, int64, error) {
	return s.repo.ListAll(ctx, status, limit, offset)
}

func (s *Service) ListByProvider(ctx context.Context, providerID uint64, day time.Time) ([]Appointment, error) {
	return s.repo.ListByProvider(ctx, providerID, day)
}

func (s *Service) SetStatus(ctx context.Context, actorID, id uint64, status Status, ip string) error {
	if err := s.repo.SetStatus(ctx, id, status); err != nil {
		return err
	}
	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionUpdate, Module: "APPOINTMENTS",
		EntityType: "appointment", EntityID: strconv.FormatUint(id, 10),
		NewData: map[string]string{"status": string(status)}, IPAddress: ip,
	})
	return nil
}

func (s *Service) Cancel(ctx context.Context, actorID, id uint64, reason, ip string) error {
	if err := s.repo.Cancel(ctx, id, actorID, reason); err != nil {
		return err
	}
	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionUpdate, Module: "APPOINTMENTS",
		EntityType: "appointment", EntityID: strconv.FormatUint(id, 10),
		NewData: map[string]string{"status": "cancelled", "reason": reason}, IPAddress: ip,
	})
	return nil
}

func (s *Service) Reschedule(ctx context.Context, actorID, id uint64, in RescheduleInput, ip string) (*Appointment, error) {
	start, end, err := parseWindow(in.ScheduledStart, in.ScheduledEnd)
	if err != nil {
		return nil, err
	}

	if err := s.repo.Reschedule(ctx, id, start, end); err != nil {
		return nil, err
	}

	updated, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionUpdate, Module: "APPOINTMENTS",
		EntityType: "appointment", EntityID: strconv.FormatUint(id, 10),
		NewData: ToResponse(updated), IPAddress: ip,
	})

	return updated, nil
}
