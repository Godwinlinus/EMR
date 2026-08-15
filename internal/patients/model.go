package patients

import "time"

type Status string

const (
	StatusActive   Status = "active"
	StatusArchived Status = "archived"
)

type Gender string

const (
	GenderMale   Gender = "male"
	GenderFemale Gender = "female"
	GenderOther  Gender = "other"
)

type MaritalStatus string

const (
	MaritalSingle   MaritalStatus = "single"
	MaritalMarried  MaritalStatus = "married"
	MaritalDivorced MaritalStatus = "divorced"
	MaritalWidowed  MaritalStatus = "widowed"
	MaritalOther    MaritalStatus = "other"
)

type Patient struct {
	ID            uint64         `db:"id"`
	PatientNumber string         `db:"patient_number"`
	FirstName     string         `db:"first_name"`
	MiddleName    *string        `db:"middle_name"`
	LastName      string         `db:"last_name"`
	DateOfBirth   time.Time      `db:"date_of_birth"`
	Gender        Gender         `db:"gender"`
	Phone         *string        `db:"phone"`
	Email         *string        `db:"email"`
	AddressLine   *string        `db:"address_line"`
	State         *string        `db:"state"`
	LGA           *string        `db:"lga"`
	BloodGroup    *string        `db:"blood_group"`
	Genotype      *string        `db:"genotype"`
	MaritalStatus *MaritalStatus `db:"marital_status"`
	Occupation    *string        `db:"occupation"`

	EmergencyContactName         *string `db:"emergency_contact_name"`
	EmergencyContactRelationship *string `db:"emergency_contact_relationship"`
	EmergencyContactPhone        *string `db:"emergency_contact_phone"`

	NextOfKinName         *string `db:"next_of_kin_name"`
	NextOfKinRelationship *string `db:"next_of_kin_relationship"`
	NextOfKinPhone        *string `db:"next_of_kin_phone"`

	HMOProvider *string `db:"hmo_provider"`
	HMONumber   *string `db:"hmo_number"`

	Status         Status     `db:"status"`
	ArchivedAt     *time.Time `db:"archived_at"`
	ArchivedBy     *uint64    `db:"archived_by"`
	ArchivedReason *string    `db:"archived_reason"`

	CreatedBy uint64    `db:"created_by"`
	UpdatedBy *uint64   `db:"updated_by"`
	CreatedAt time.Time `db:"created_at"`
	UpdatedAt time.Time `db:"updated_at"`
}

type Identifier struct {
	ID              uint64    `db:"id"`
	PatientID       uint64    `db:"patient_id"`
	IdentifierType  string    `db:"identifier_type"`
	IdentifierValue string    `db:"identifier_value"`
	CreatedAt       time.Time `db:"created_at"`
}
