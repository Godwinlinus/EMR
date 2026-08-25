package billing

import "time"

type InvoiceItemInput struct {
	Description string  `json:"description" validate:"required,max=255"`
	Quantity    uint16  `json:"quantity" validate:"omitempty"`
	UnitPrice   float64 `json:"unit_price" validate:"required,gt=0"`
}

type CreateInvoiceInput struct {
	PatientID   uint64             `json:"patient_id" validate:"required"`
	EncounterID uint64             `json:"encounter_id" validate:"omitempty"`
	Notes       string             `json:"notes" validate:"omitempty"`
	Items       []InvoiceItemInput `json:"items" validate:"required,min=1,dive"`
}

type CancelInvoiceInput struct {
	Reason string `json:"reason" validate:"required,min=3,max=255"`
}

type CreatePaymentInput struct {
	InvoiceID uint64  `json:"invoice_id" validate:"required"`
	Amount    float64 `json:"amount" validate:"required,gt=0"`
	Method    string  `json:"method" validate:"omitempty,oneof=cash card transfer hmo other"`
	Reference string  `json:"reference" validate:"omitempty,max=100"`
}

type InvoiceResponse struct {
	ID                 uint64        `json:"id"`
	PatientID          uint64        `json:"patient_id"`
	EncounterID        *uint64       `json:"encounter_id"`
	Status             InvoiceStatus `json:"status"`
	TotalAmount        float64       `json:"total_amount"`
	AmountPaid         float64       `json:"amount_paid"`
	Notes              *string       `json:"notes"`
	CancellationReason *string       `json:"cancellation_reason"`
	CreatedAt          time.Time     `json:"created_at"`
	UpdatedAt          time.Time     `json:"updated_at"`
}

func ToInvoiceResponse(i *Invoice) InvoiceResponse {
	return InvoiceResponse{
		ID: i.ID, PatientID: i.PatientID, EncounterID: i.EncounterID, Status: i.Status,
		TotalAmount: i.TotalAmount, AmountPaid: i.AmountPaid, Notes: i.Notes,
		CancellationReason: i.CancellationReason, CreatedAt: i.CreatedAt, UpdatedAt: i.UpdatedAt,
	}
}

type InvoiceItemResponse struct {
	ID          uint64  `json:"id"`
	InvoiceID   uint64  `json:"invoice_id"`
	Description string  `json:"description"`
	Quantity    uint16  `json:"quantity"`
	UnitPrice   float64 `json:"unit_price"`
	Amount      float64 `json:"amount"`
}

func ToInvoiceItemResponse(i *InvoiceItem) InvoiceItemResponse {
	return InvoiceItemResponse{
		ID: i.ID, InvoiceID: i.InvoiceID, Description: i.Description,
		Quantity: i.Quantity, UnitPrice: i.UnitPrice, Amount: i.Amount,
	}
}

type PaymentResponse struct {
	ID         uint64        `json:"id"`
	InvoiceID  uint64        `json:"invoice_id"`
	PatientID  uint64        `json:"patient_id"`
	Amount     float64       `json:"amount"`
	Method     PaymentMethod `json:"method"`
	Reference  *string       `json:"reference"`
	ReceivedBy uint64        `json:"received_by"`
	ReceivedAt time.Time     `json:"received_at"`
}

func ToPaymentResponse(p *Payment) PaymentResponse {
	return PaymentResponse{
		ID: p.ID, InvoiceID: p.InvoiceID, PatientID: p.PatientID, Amount: p.Amount,
		Method: p.Method, Reference: p.Reference, ReceivedBy: p.ReceivedBy, ReceivedAt: p.ReceivedAt,
	}
}
