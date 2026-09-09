package laboratory

import (
	"context"
	"strconv"

	"emr-backend/internal/audit"
<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
	"emr-backend/internal/notifications"
=======
>>>>>>> 213ff5e (Worked on laboratory and some db migrations)
=======
	"emr-backend/internal/notifications"
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
	"emr-backend/internal/notifications"
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
	apperrors "emr-backend/pkg/errors"
)

type Service struct {
<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
	repo   *Repository
	audit  *audit.Service
	notify *notifications.Service
}

func NewService(repo *Repository, auditSvc *audit.Service, notifySvc *notifications.Service) *Service {
	return &Service{repo: repo, audit: auditSvc, notify: notifySvc}
=======
	repo  *Repository
	audit *audit.Service
}

func NewService(repo *Repository, auditSvc *audit.Service) *Service {
	return &Service{repo: repo, audit: auditSvc}
>>>>>>> 213ff5e (Worked on laboratory and some db migrations)
=======
	repo   *Repository
	audit  *audit.Service
	notify *notifications.Service
}

func NewService(repo *Repository, auditSvc *audit.Service, notifySvc *notifications.Service) *Service {
	return &Service{repo: repo, audit: auditSvc, notify: notifySvc}
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
	repo   *Repository
	audit  *audit.Service
	notify *notifications.Service
}

func NewService(repo *Repository, auditSvc *audit.Service, notifySvc *notifications.Service) *Service {
	return &Service{repo: repo, audit: auditSvc, notify: notifySvc}
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
}

func (s *Service) CreateOrder(ctx context.Context, actorID uint64, in CreateOrderInput, ip string) (*Order, error) {
	o := &Order{
		PatientID:   in.PatientID,
		EncounterID: in.EncounterID,
		ProviderID:  in.ProviderID,
		TestName:    in.TestName,
		Priority:    PriorityRoutine,
		CreatedBy:   actorID,
	}
	if in.TestCode != "" {
		o.TestCode = &in.TestCode
	}
	if in.Priority != "" {
		o.Priority = Priority(in.Priority)
	}
	if in.Notes != "" {
		o.Notes = &in.Notes
	}

	created, err := s.repo.CreateOrder(ctx, o)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionCreate, Module: "LABORATORY",
		EntityType: "lab_order", EntityID: strconv.FormatUint(created.ID, 10),
		NewData: ToOrderResponse(created), IPAddress: ip,
	})

	return created, nil
}

func (s *Service) GetOrder(ctx context.Context, id uint64) (*Order, error) {
	return s.repo.FindOrderByID(ctx, id)
}

func (s *Service) ListOrdersByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Order, int64, error) {
	return s.repo.ListOrdersByPatient(ctx, patientID, limit, offset)
}

func (s *Service) ListOrdersByEncounter(ctx context.Context, encounterID uint64) ([]Order, error) {
	return s.repo.ListOrdersByEncounter(ctx, encounterID)
}

func (s *Service) SetOrderStatus(ctx context.Context, actorID, id uint64, in OrderStatusInput, ip string) (*Order, error) {
	if in.Status == OrderStatusCancelled && in.Reason == "" {
		return nil, apperrors.Validation("validation failed", map[string]string{"reason": "required when cancelling an order"})
	}

	before, err := s.repo.FindOrderByID(ctx, id)
	if err != nil {
		return nil, err
	}

	var reason *string
	if in.Reason != "" {
		reason = &in.Reason
	}
	if err := s.repo.SetStatus(ctx, id, in.Status, reason); err != nil {
		return nil, err
	}

	after, err := s.repo.FindOrderByID(ctx, id)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionUpdate, Module: "LABORATORY",
		EntityType: "lab_order", EntityID: strconv.FormatUint(id, 10),
		OldData: ToOrderResponse(before), NewData: ToOrderResponse(after), IPAddress: ip,
	})

	return after, nil
}

func (s *Service) CreateResult(ctx context.Context, actorID uint64, in CreateResultInput, ip string) (*Result, error) {
	order, err := s.repo.FindOrderByID(ctx, in.LabOrderID)
	if err != nil {
		return nil, err
	}

	res := &Result{
		LabOrderID:   in.LabOrderID,
		PatientID:    order.PatientID,
		ResultValue:  in.ResultValue,
		AbnormalFlag: FlagNormal,
		PerformedBy:  actorID,
	}
	if in.Unit != "" {
		res.Unit = &in.Unit
	}
	if in.ReferenceRange != "" {
		res.ReferenceRange = &in.ReferenceRange
	}
	if in.AbnormalFlag != "" {
		res.AbnormalFlag = AbnormalFlag(in.AbnormalFlag)
	}
	if in.Notes != "" {
		res.Notes = &in.Notes
	}

	created, err := s.repo.CreateResult(ctx, res)
	if err != nil {
		return nil, err
	}

	// Results are safety-critical (they drive treatment decisions), so every
	// create is audited unconditionally, same as allergies.
	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionCreate, Module: "LABORATORY",
		EntityType: "lab_result", EntityID: strconv.FormatUint(created.ID, 10),
		NewData: ToResultResponse(created), IPAddress: ip,
	})

<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
	s.notify.Notify(ctx, order.ProviderID, "lab_result_ready", "Lab result ready",
		order.TestName+" result recorded for a patient you ordered it for",
		map[string]uint64{"lab_order_id": order.ID, "lab_result_id": created.ID, "patient_id": order.PatientID})

<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 213ff5e (Worked on laboratory and some db migrations)
=======
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
	return created, nil
}

func (s *Service) ListResultsByOrder(ctx context.Context, orderID uint64) ([]Result, error) {
	return s.repo.ListResultsByOrder(ctx, orderID)
}

func (s *Service) ListResultsByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Result, int64, error) {
	return s.repo.ListResultsByPatient(ctx, patientID, limit, offset)
}
