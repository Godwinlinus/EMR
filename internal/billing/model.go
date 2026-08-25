package billing

import "time"

type InvoiceStatus string

const (
	InvoiceStatusUnpaid        InvoiceStatus = "unpaid"
	InvoiceStatusPartiallyPaid InvoiceStatus = "partially_paid"
	InvoiceStatusPaid          InvoiceStatus = "paid"
	InvoiceStatusCancelled     InvoiceStatus = "cancelled"
)

type PaymentMethod string

const (
	MethodCash     PaymentMethod = "cash"
	MethodCard     PaymentMethod = "card"
	MethodTransfer PaymentMethod = "transfer"
	MethodHMO      PaymentMethod = "hmo"
	MethodOther    PaymentMethod = "other"
)

type Invoice struct {
	ID                 uint64        `db:"id"`
	PatientID          uint64        `db:"patient_id"`
	EncounterID        *uint64       `db:"encounter_id"`
	Status             InvoiceStatus `db:"status"`
	TotalAmount        float64       `db:"total_amount"`
	AmountPaid         float64       `db:"amount_paid"`
	Notes              *string       `db:"notes"`
	CancellationReason *string       `db:"cancellation_reason"`
	CreatedBy          uint64        `db:"created_by"`
	CreatedAt          time.Time     `db:"created_at"`
	UpdatedAt          time.Time     `db:"updated_at"`
}

type InvoiceItem struct {
	ID          uint64    `db:"id"`
	InvoiceID   uint64    `db:"invoice_id"`
	Description string    `db:"description"`
	Quantity    uint16    `db:"quantity"`
	UnitPrice   float64   `db:"unit_price"`
	Amount      float64   `db:"amount"`
	CreatedAt   time.Time `db:"created_at"`
}

type Payment struct {
	ID         uint64        `db:"id"`
	InvoiceID  uint64        `db:"invoice_id"`
	PatientID  uint64        `db:"patient_id"`
	Amount     float64       `db:"amount"`
	Method     PaymentMethod `db:"method"`
	Reference  *string       `db:"reference"`
	ReceivedBy uint64        `db:"received_by"`
	ReceivedAt time.Time     `db:"received_at"`
	CreatedAt  time.Time     `db:"created_at"`
}
