package laboratory

import "time"

type CreateOrderInput struct {
	PatientID   uint64 `json:"patient_id" validate:"required"`
	EncounterID uint64 `json:"encounter_id" validate:"required"`
	ProviderID  uint64 `json:"provider_id" validate:"required"`
	TestName    string `json:"test_name" validate:"required,max=255"`
	TestCode    string `json:"test_code" validate:"omitempty,max=20"`
	Priority    string `json:"priority" validate:"omitempty,oneof=routine urgent"`
	Notes       string `json:"notes" validate:"omitempty"`
}

type OrderStatusInput struct {
	Status OrderStatus `json:"status" validate:"required,oneof=sample_collected in_progress completed cancelled"`
	Reason string      `json:"reason" validate:"omitempty,max=255"`
}

type OrderResponse struct {
	ID                 uint64      `json:"id"`
	PatientID          uint64      `json:"patient_id"`
	EncounterID        uint64      `json:"encounter_id"`
	ProviderID         uint64      `json:"provider_id"`
	TestName           string      `json:"test_name"`
	TestCode           *string     `json:"test_code"`
	Priority           Priority    `json:"priority"`
	Status             OrderStatus `json:"status"`
	Notes              *string     `json:"notes"`
	CancellationReason *string     `json:"cancellation_reason"`
	CreatedAt          time.Time   `json:"created_at"`
	UpdatedAt          time.Time   `json:"updated_at"`
}

func ToOrderResponse(o *Order) OrderResponse {
	return OrderResponse{
		ID: o.ID, PatientID: o.PatientID, EncounterID: o.EncounterID, ProviderID: o.ProviderID,
		TestName: o.TestName, TestCode: o.TestCode, Priority: o.Priority, Status: o.Status,
		Notes: o.Notes, CancellationReason: o.CancellationReason,
		CreatedAt: o.CreatedAt, UpdatedAt: o.UpdatedAt,
	}
}

type CreateResultInput struct {
	LabOrderID     uint64 `json:"lab_order_id" validate:"required"`
	ResultValue    string `json:"result_value" validate:"required"`
	Unit           string `json:"unit" validate:"omitempty,max=50"`
	ReferenceRange string `json:"reference_range" validate:"omitempty,max=100"`
	AbnormalFlag   string `json:"abnormal_flag" validate:"omitempty,oneof=normal abnormal critical"`
	Notes          string `json:"notes" validate:"omitempty"`
}

type ResultResponse struct {
	ID             uint64       `json:"id"`
	LabOrderID     uint64       `json:"lab_order_id"`
	PatientID      uint64       `json:"patient_id"`
	ResultValue    string       `json:"result_value"`
	Unit           *string      `json:"unit"`
	ReferenceRange *string      `json:"reference_range"`
	AbnormalFlag   AbnormalFlag `json:"abnormal_flag"`
	Notes          *string      `json:"notes"`
	PerformedBy    uint64       `json:"performed_by"`
	ResultDate     time.Time    `json:"result_date"`
	CreatedAt      time.Time    `json:"created_at"`
}

func ToResultResponse(r *Result) ResultResponse {
	return ResultResponse{
		ID: r.ID, LabOrderID: r.LabOrderID, PatientID: r.PatientID, ResultValue: r.ResultValue,
		Unit: r.Unit, ReferenceRange: r.ReferenceRange, AbnormalFlag: r.AbnormalFlag, Notes: r.Notes,
		PerformedBy: r.PerformedBy, ResultDate: r.ResultDate, CreatedAt: r.CreatedAt,
	}
}
