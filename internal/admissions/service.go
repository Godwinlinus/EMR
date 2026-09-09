package admissions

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
>>>>>>> c62132c (Worked on Reports, Admissions and Inventory Module)
=======
func NewService(repo *Repository, auditSvc *audit.Service, notifySvc *notifications.Service) *Service {
	return &Service{repo: repo, audit: auditSvc, notify: notifySvc}
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
}

func (s *Service) CreateBed(ctx context.Context, actorID uint64, in CreateBedInput, ip string) (*Bed, error) {
	created, err := s.repo.CreateBed(ctx, &Bed{WardName: in.WardName, BedNumber: in.BedNumber})
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionCreate, Module: "ADMISSIONS",
		EntityType: "bed", EntityID: strconv.FormatUint(created.ID, 10),
		NewData: ToBedResponse(created), IPAddress: ip,
	})

	return created, nil
}

func (s *Service) ListBeds(ctx context.Context, status *BedStatus) ([]Bed, error) {
	return s.repo.ListBeds(ctx, status)
}

func (s *Service) Create(ctx context.Context, actorID uint64, in CreateInput, ip string) (*Admission, error) {
	a := &Admission{
		PatientID:  in.PatientID,
		BedID:      in.BedID,
		ProviderID: in.ProviderID,
		CreatedBy:  actorID,
	}
	if in.AdmissionReason != "" {
		a.AdmissionReason = &in.AdmissionReason
	}

	created, err := s.repo.Create(ctx, a)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionCreate, Module: "ADMISSIONS",
		EntityType: "admission", EntityID: strconv.FormatUint(created.ID, 10),
		NewData: ToResponse(created), IPAddress: ip,
	})

<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
	s.notify.NotifyRole(ctx, "NURSE", "admission_alert", "New admission",
		"A patient has been admitted and needs ward attention",
		map[string]uint64{"admission_id": created.ID, "patient_id": created.PatientID, "bed_id": created.BedID})

<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> c62132c (Worked on Reports, Admissions and Inventory Module)
=======
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
	return created, nil
}

func (s *Service) Get(ctx context.Context, id uint64) (*Admission, error) {
	return s.repo.FindByID(ctx, id)
}

func (s *Service) ListByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Admission, int64, error) {
	return s.repo.ListByPatient(ctx, patientID, limit, offset)
}

func (s *Service) ListByStatus(ctx context.Context, status AdmissionStatus) ([]Admission, error) {
	return s.repo.ListByStatus(ctx, status)
}

func (s *Service) Transfer(ctx context.Context, actorID, id uint64, in TransferInput, ip string) (*Admission, error) {
	before, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, err
	}

	after, err := s.repo.Transfer(ctx, id, in.BedID)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionUpdate, Module: "ADMISSIONS",
		EntityType: "admission", EntityID: strconv.FormatUint(id, 10),
		OldData: ToResponse(before), NewData: ToResponse(after), IPAddress: ip,
	})

	return after, nil
}

func (s *Service) Discharge(ctx context.Context, actorID, id uint64, in DischargeInput, ip string) (*Admission, error) {
	var summary *string
	if in.DischargeSummary != "" {
		summary = &in.DischargeSummary
	}

	after, err := s.repo.Discharge(ctx, id, actorID, summary)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionUpdate, Module: "ADMISSIONS",
		EntityType: "admission", EntityID: strconv.FormatUint(id, 10),
		NewData: ToResponse(after), IPAddress: ip,
	})

	return after, nil
}
