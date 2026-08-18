package laboratory

import "time"

type Priority string

const (
	PriorityRoutine Priority = "routine"
	PriorityUrgent  Priority = "urgent"
)

type OrderStatus string

const (
	OrderStatusOrdered         OrderStatus = "ordered"
	OrderStatusSampleCollected OrderStatus = "sample_collected"
	OrderStatusInProgress      OrderStatus = "in_progress"
	OrderStatusCompleted       OrderStatus = "completed"
	OrderStatusCancelled       OrderStatus = "cancelled"
)

type AbnormalFlag string

const (
	FlagNormal   AbnormalFlag = "normal"
	FlagAbnormal AbnormalFlag = "abnormal"
	FlagCritical AbnormalFlag = "critical"
)

type Order struct {
	ID                 uint64      `db:"id"`
	PatientID          uint64      `db:"patient_id"`
	EncounterID        uint64      `db:"encounter_id"`
	ProviderID         uint64      `db:"provider_id"`
	TestName           string      `db:"test_name"`
	TestCode           *string     `db:"test_code"`
	Priority           Priority    `db:"priority"`
	Status             OrderStatus `db:"status"`
	Notes              *string     `db:"notes"`
	CancellationReason *string     `db:"cancellation_reason"`
	CreatedBy          uint64      `db:"created_by"`
	CreatedAt          time.Time   `db:"created_at"`
	UpdatedAt          time.Time   `db:"updated_at"`
}

type Result struct {
	ID             uint64       `db:"id"`
	LabOrderID     uint64       `db:"lab_order_id"`
	PatientID      uint64       `db:"patient_id"`
	ResultValue    string       `db:"result_value"`
	Unit           *string      `db:"unit"`
	ReferenceRange *string      `db:"reference_range"`
	AbnormalFlag   AbnormalFlag `db:"abnormal_flag"`
	Notes          *string      `db:"notes"`
	PerformedBy    uint64       `db:"performed_by"`
	ResultDate     time.Time    `db:"result_date"`
	CreatedAt      time.Time    `db:"created_at"`
}
