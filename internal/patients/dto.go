package patients

import "time"

type IdentifierInput struct {
	Type  string `json:"type" validate:"required,max=50"`
	Value string `json:"value" validate:"required,max=150"`
}

type CreateInput struct {
	FirstName     string `json:"first_name" validate:"required,min=1,max=100"`
	MiddleName    string `json:"middle_name" validate:"omitempty,max=100"`
	LastName      string `json:"last_name" validate:"required,min=1,max=100"`
	DateOfBirth   string `json:"date_of_birth" validate:"required"` // YYYY-MM-DD
	Gender        Gender `json:"gender" validate:"required,oneof=male female other"`
	Phone         string `json:"phone" validate:"omitempty,max=50"`
	Email         string `json:"email" validate:"omitempty,email"`
	AddressLine   string `json:"address_line" validate:"omitempty,max=255"`
	State         string `json:"state" validate:"omitempty,max=100"`
	LGA           string `json:"lga" validate:"omitempty,max=100"`
	BloodGroup    string `json:"blood_group" validate:"omitempty,max=10"`
	Genotype      string `json:"genotype" validate:"omitempty,max=10"`
	MaritalStatus string `json:"marital_status" validate:"omitempty,oneof=single married divorced widowed other"`
	Occupation    string `json:"occupation" validate:"omitempty,max=150"`

	EmergencyContactName         string `json:"emergency_contact_name" validate:"omitempty,max=150"`
	EmergencyContactRelationship string `json:"emergency_contact_relationship" validate:"omitempty,max=100"`
	EmergencyContactPhone        string `json:"emergency_contact_phone" validate:"omitempty,max=50"`

	NextOfKinName         string `json:"next_of_kin_name" validate:"omitempty,max=150"`
	NextOfKinRelationship string `json:"next_of_kin_relationship" validate:"omitempty,max=100"`
	NextOfKinPhone        string `json:"next_of_kin_phone" validate:"omitempty,max=50"`

	HMOProvider string `json:"hmo_provider" validate:"omitempty,max=150"`
	HMONumber   string `json:"hmo_number" validate:"omitempty,max=100"`

	Identifiers []IdentifierInput `json:"identifiers" validate:"dive"`

	// Force skips duplicate-candidate matching (spec section 12) — set once
	// the caller (a receptionist) has reviewed the candidates and confirmed
	// this is genuinely a new patient.
	Force bool `json:"force"`
}

type UpdateInput struct {
	Phone         string `json:"phone" validate:"omitempty,max=50"`
	Email         string `json:"email" validate:"omitempty,email"`
	AddressLine   string `json:"address_line" validate:"omitempty,max=255"`
	State         string `json:"state" validate:"omitempty,max=100"`
	LGA           string `json:"lga" validate:"omitempty,max=100"`
	BloodGroup    string `json:"blood_group" validate:"omitempty,max=10"`
	Genotype      string `json:"genotype" validate:"omitempty,max=10"`
	MaritalStatus string `json:"marital_status" validate:"omitempty,oneof=single married divorced widowed other"`
	Occupation    string `json:"occupation" validate:"omitempty,max=150"`

	EmergencyContactName         string `json:"emergency_contact_name" validate:"omitempty,max=150"`
	EmergencyContactRelationship string `json:"emergency_contact_relationship" validate:"omitempty,max=100"`
	EmergencyContactPhone        string `json:"emergency_contact_phone" validate:"omitempty,max=50"`

	NextOfKinName         string `json:"next_of_kin_name" validate:"omitempty,max=150"`
	NextOfKinRelationship string `json:"next_of_kin_relationship" validate:"omitempty,max=100"`
	NextOfKinPhone        string `json:"next_of_kin_phone" validate:"omitempty,max=50"`

	HMOProvider string `json:"hmo_provider" validate:"omitempty,max=150"`
	HMONumber   string `json:"hmo_number" validate:"omitempty,max=100"`
}

type ArchiveInput struct {
	Reason string `json:"reason" validate:"required,min=3,max=255"`
}

type Response struct {
	ID            uint64         `json:"id"`
	PatientNumber string         `json:"patient_number"`
	FirstName     string         `json:"first_name"`
	MiddleName    *string        `json:"middle_name"`
	LastName      string         `json:"last_name"`
	DateOfBirth   string         `json:"date_of_birth"`
	Gender        Gender         `json:"gender"`
	Phone         *string        `json:"phone"`
	Email         *string        `json:"email"`
	AddressLine   *string        `json:"address_line"`
	State         *string        `json:"state"`
	LGA           *string        `json:"lga"`
	BloodGroup    *string        `json:"blood_group"`
	Genotype      *string        `json:"genotype"`
	MaritalStatus *MaritalStatus `json:"marital_status"`
	Occupation    *string        `json:"occupation"`

	EmergencyContactName         *string `json:"emergency_contact_name"`
	EmergencyContactRelationship *string `json:"emergency_contact_relationship"`
	EmergencyContactPhone        *string `json:"emergency_contact_phone"`

	NextOfKinName         *string `json:"next_of_kin_name"`
	NextOfKinRelationship *string `json:"next_of_kin_relationship"`
	NextOfKinPhone        *string `json:"next_of_kin_phone"`

	HMOProvider *string `json:"hmo_provider"`
	HMONumber   *string `json:"hmo_number"`

	Status      Status       `json:"status"`
	Identifiers []Identifier `json:"identifiers,omitempty"`

	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// DuplicateCandidate is a slimmed-down view returned when registration
// finds a possible existing match, so the caller can decide whether to
// proceed with Force: true.
type DuplicateCandidate struct {
	ID            uint64  `json:"id" db:"id"`
	PatientNumber string  `json:"patient_number" db:"patient_number"`
	FirstName     string  `json:"first_name" db:"first_name"`
	LastName      string  `json:"last_name" db:"last_name"`
	DateOfBirth   string  `json:"date_of_birth" db:"date_of_birth"`
	Phone         *string `json:"phone" db:"phone"`
}

func ToResponse(p *Patient, identifiers []Identifier) Response {
	return Response{
		ID:            p.ID,
		PatientNumber: p.PatientNumber,
		FirstName:     p.FirstName,
		MiddleName:    p.MiddleName,
		LastName:      p.LastName,
		DateOfBirth:   p.DateOfBirth.Format("2006-01-02"),
		Gender:        p.Gender,
		Phone:         p.Phone,
		Email:         p.Email,
		AddressLine:   p.AddressLine,
		State:         p.State,
		LGA:           p.LGA,
		BloodGroup:    p.BloodGroup,
		Genotype:      p.Genotype,
		MaritalStatus: p.MaritalStatus,
		Occupation:    p.Occupation,

		EmergencyContactName:         p.EmergencyContactName,
		EmergencyContactRelationship: p.EmergencyContactRelationship,
		EmergencyContactPhone:        p.EmergencyContactPhone,

		NextOfKinName:         p.NextOfKinName,
		NextOfKinRelationship: p.NextOfKinRelationship,
		NextOfKinPhone:        p.NextOfKinPhone,

		HMOProvider: p.HMOProvider,
		HMONumber:   p.HMONumber,

		Status:      p.Status,
		Identifiers: identifiers,

		CreatedAt: p.CreatedAt,
		UpdatedAt: p.UpdatedAt,
	}
}
