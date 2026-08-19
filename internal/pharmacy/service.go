package pharmacy

import (
	"context"
	"strconv"

	"emr-backend/internal/audit"
<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
	"emr-backend/internal/notifications"
)

type Service struct {
	repo   *Repository
	audit  *audit.Service
	notify *notifications.Service
}

func NewService(repo *Repository, auditSvc *audit.Service, notifySvc *notifications.Service) *Service {
	return &Service{repo: repo, audit: auditSvc, notify: notifySvc}
<<<<<<< HEAD
=======
=======
	"emr-backend/internal/notifications"
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
)

type Service struct {
	repo   *Repository
	audit  *audit.Service
	notify *notifications.Service
}

<<<<<<< HEAD
func NewService(repo *Repository, auditSvc *audit.Service) *Service {
	return &Service{repo: repo, audit: auditSvc}
>>>>>>> 133489e (Worked on Pharmacy Module and db migrations)
=======
func NewService(repo *Repository, auditSvc *audit.Service, notifySvc *notifications.Service) *Service {
	return &Service{repo: repo, audit: auditSvc, notify: notifySvc}
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
}

func (s *Service) Create(ctx context.Context, actorID uint64, in CreateInput, ip string) (*Prescription, error) {
	p := &Prescription{
		PatientID:      in.PatientID,
		EncounterID:    in.EncounterID,
		ProviderID:     in.ProviderID,
		MedicationName: in.MedicationName,
		Dosage:         in.Dosage,
		Frequency:      in.Frequency,
		CreatedBy:      actorID,
	}
	if in.Duration != "" {
		p.Duration = &in.Duration
	}
	if in.Route != "" {
		p.Route = &in.Route
	}
	if in.Quantity != 0 {
		p.Quantity = &in.Quantity
	}
	if in.Instructions != "" {
		p.Instructions = &in.Instructions
	}

	created, err := s.repo.Create(ctx, p)
	if err != nil {
		return nil, err
	}

	// Prescriptions are safety-critical, so every create is audited
	// unconditionally, same as allergies and lab results.
	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionCreate, Module: "PHARMACY",
		EntityType: "prescription", EntityID: strconv.FormatUint(created.ID, 10),
		NewData: ToResponse(created), IPAddress: ip,
	})

<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
	s.notify.NotifyRole(ctx, "PHARMACIST", "prescription_pending", "New prescription to dispense",
		created.MedicationName+" "+created.Dosage,
		map[string]uint64{"prescription_id": created.ID, "patient_id": created.PatientID})

<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 133489e (Worked on Pharmacy Module and db migrations)
=======
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
	return created, nil
}

func (s *Service) Get(ctx context.Context, id uint64) (*Prescription, error) {
	return s.repo.FindByID(ctx, id)
}

func (s *Service) ListByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Prescription, int64, error) {
	return s.repo.ListByPatient(ctx, patientID, limit, offset)
}

func (s *Service) ListByEncounter(ctx context.Context, encounterID uint64) ([]Prescription, error) {
	return s.repo.ListByEncounter(ctx, encounterID)
}

func (s *Service) Dispense(ctx context.Context, actorID, id uint64, ip string) (*Prescription, error) {
	before, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, err
	}

	if err := s.repo.Dispense(ctx, id, actorID); err != nil {
		return nil, err
	}

	after, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionUpdate, Module: "PHARMACY",
		EntityType: "prescription", EntityID: strconv.FormatUint(id, 10),
		OldData: ToResponse(before), NewData: ToResponse(after), IPAddress: ip,
	})

	return after, nil
}

func (s *Service) Cancel(ctx context.Context, actorID, id uint64, reason, ip string) error {
	if err := s.repo.Cancel(ctx, id, reason); err != nil {
		return err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionUpdate, Module: "PHARMACY",
		EntityType: "prescription", EntityID: strconv.FormatUint(id, 10),
		NewData: map[string]string{"status": "cancelled", "reason": reason}, IPAddress: ip,
	})

	return nil
}
