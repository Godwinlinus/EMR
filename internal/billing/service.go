package billing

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

func (s *Service) CreateInvoice(ctx context.Context, actorID uint64, in CreateInvoiceInput, ip string) (*Invoice, error) {
	inv := &Invoice{
		PatientID: in.PatientID,
		CreatedBy: actorID,
	}
	if in.EncounterID != 0 {
		inv.EncounterID = &in.EncounterID
	}
	if in.Notes != "" {
		inv.Notes = &in.Notes
	}

	items := make([]InvoiceItem, 0, len(in.Items))
	for _, i := range in.Items {
		qty := i.Quantity
		if qty == 0 {
			qty = 1
		}
		items = append(items, InvoiceItem{Description: i.Description, Quantity: qty, UnitPrice: i.UnitPrice})
	}

	created, err := s.repo.Create(ctx, inv, items)
	if err != nil {
		return nil, err
	}

	// Invoices are financial records, so every create is audited
	// unconditionally, same as allergies and lab results.
	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionCreate, Module: "BILLING",
		EntityType: "invoice", EntityID: strconv.FormatUint(created.ID, 10),
		NewData: ToInvoiceResponse(created), IPAddress: ip,
	})

	return created, nil
}

func (s *Service) GetInvoice(ctx context.Context, id uint64) (*Invoice, error) {
	return s.repo.FindByID(ctx, id)
}

func (s *Service) ListInvoicesByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Invoice, int64, error) {
	return s.repo.ListByPatient(ctx, patientID, limit, offset)
}

func (s *Service) ListAllInvoices(ctx context.Context, status *InvoiceStatus, limit, offset int) ([]Invoice, int64, error) {
	return s.repo.ListAll(ctx, status, limit, offset)
}

func (s *Service) ListItemsByInvoice(ctx context.Context, invoiceID uint64) ([]InvoiceItem, error) {
	return s.repo.ListItemsByInvoice(ctx, invoiceID)
}

func (s *Service) CancelInvoice(ctx context.Context, actorID, id uint64, reason, ip string) error {
	if err := s.repo.Cancel(ctx, id, reason); err != nil {
		return err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionUpdate, Module: "BILLING",
		EntityType: "invoice", EntityID: strconv.FormatUint(id, 10),
		NewData: map[string]string{"status": "cancelled", "reason": reason}, IPAddress: ip,
	})

	return nil
}

func (s *Service) CreatePayment(ctx context.Context, actorID uint64, in CreatePaymentInput, ip string) (*Payment, error) {
	p := &Payment{
		InvoiceID:  in.InvoiceID,
		Amount:     in.Amount,
		Method:     MethodCash,
		ReceivedBy: actorID,
	}
	if in.Method != "" {
		p.Method = PaymentMethod(in.Method)
	}
	if in.Reference != "" {
		p.Reference = &in.Reference
	}

	created, err := s.repo.CreatePayment(ctx, p)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionCreate, Module: "BILLING",
		EntityType: "payment", EntityID: strconv.FormatUint(created.ID, 10),
		NewData: ToPaymentResponse(created), IPAddress: ip,
	})

	return created, nil
}

func (s *Service) ListPaymentsByInvoice(ctx context.Context, invoiceID uint64) ([]Payment, error) {
	return s.repo.ListPaymentsByInvoice(ctx, invoiceID)
}

func (s *Service) ListPaymentsByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Payment, int64, error) {
	return s.repo.ListPaymentsByPatient(ctx, patientID, limit, offset)
}
