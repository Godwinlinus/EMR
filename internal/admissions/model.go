package admissions

import "time"

type BedStatus string

const (
	BedAvailable   BedStatus = "available"
	BedOccupied    BedStatus = "occupied"
	BedMaintenance BedStatus = "maintenance"
)

type AdmissionStatus string

const (
	StatusAdmitted   AdmissionStatus = "admitted"
	StatusDischarged AdmissionStatus = "discharged"
)

type Bed struct {
	ID        uint64    `db:"id"`
	WardName  string    `db:"ward_name"`
	BedNumber string    `db:"bed_number"`
	Status    BedStatus `db:"status"`
	CreatedAt time.Time `db:"created_at"`
	UpdatedAt time.Time `db:"updated_at"`
}

type Admission struct {
	ID               uint64          `db:"id"`
	PatientID        uint64          `db:"patient_id"`
	BedID            uint64          `db:"bed_id"`
	ProviderID       uint64          `db:"provider_id"`
	AdmissionReason  *string         `db:"admission_reason"`
	Status           AdmissionStatus `db:"status"`
	AdmittedAt       time.Time       `db:"admitted_at"`
	DischargedAt     *time.Time      `db:"discharged_at"`
	DischargeSummary *string         `db:"discharge_summary"`
	DischargedBy     *uint64         `db:"discharged_by"`
	CreatedBy        uint64          `db:"created_by"`
	CreatedAt        time.Time       `db:"created_at"`
	UpdatedAt        time.Time       `db:"updated_at"`
}
