package vitals

import "time"

type CreateInput struct {
	PatientID              uint64   `json:"patient_id" validate:"required"`
	EncounterID            uint64   `json:"encounter_id" validate:"required"`
	TemperatureCelsius     *float64 `json:"temperature_celsius" validate:"omitempty,gte=25,lte=45"`
	BloodPressureSystolic  *uint16  `json:"blood_pressure_systolic" validate:"omitempty,gte=40,lte=300"`
	BloodPressureDiastolic *uint16  `json:"blood_pressure_diastolic" validate:"omitempty,gte=20,lte=200"`
	HeartRate              *uint16  `json:"heart_rate" validate:"omitempty,gte=20,lte=300"`
	RespiratoryRate        *uint16  `json:"respiratory_rate" validate:"omitempty,gte=5,lte=100"`
	OxygenSaturation       *uint16  `json:"oxygen_saturation" validate:"omitempty,gte=0,lte=100"`
	WeightKg               *float64 `json:"weight_kg" validate:"omitempty,gt=0,lte=500"`
	HeightCm               *float64 `json:"height_cm" validate:"omitempty,gt=0,lte=300"`
	PainScore              *uint8   `json:"pain_score" validate:"omitempty,lte=10"`
}

type Response struct {
	ID                     uint64    `json:"id"`
	PatientID              uint64    `json:"patient_id"`
	EncounterID            uint64    `json:"encounter_id"`
	TemperatureCelsius     *float64  `json:"temperature_celsius"`
	BloodPressureSystolic  *uint16   `json:"blood_pressure_systolic"`
	BloodPressureDiastolic *uint16   `json:"blood_pressure_diastolic"`
	HeartRate              *uint16   `json:"heart_rate"`
	RespiratoryRate        *uint16   `json:"respiratory_rate"`
	OxygenSaturation       *uint16   `json:"oxygen_saturation"`
	WeightKg               *float64  `json:"weight_kg"`
	HeightCm               *float64  `json:"height_cm"`
	BMI                    *float64  `json:"bmi"`
	PainScore              *uint8    `json:"pain_score"`
	CreatedAt              time.Time `json:"created_at"`
}

func ToResponse(v *Vitals) Response {
	return Response{
		ID: v.ID, PatientID: v.PatientID, EncounterID: v.EncounterID,
		TemperatureCelsius:    v.TemperatureCelsius,
		BloodPressureSystolic: v.BloodPressureSystolic, BloodPressureDiastolic: v.BloodPressureDiastolic,
		HeartRate: v.HeartRate, RespiratoryRate: v.RespiratoryRate, OxygenSaturation: v.OxygenSaturation,
		WeightKg: v.WeightKg, HeightCm: v.HeightCm, BMI: v.BMI, PainScore: v.PainScore,
		CreatedAt: v.CreatedAt,
	}
}
