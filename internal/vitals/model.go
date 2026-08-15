package vitals

import "time"

type Vitals struct {
	ID                     uint64    `db:"id"`
	PatientID              uint64    `db:"patient_id"`
	EncounterID            uint64    `db:"encounter_id"`
	TemperatureCelsius     *float64  `db:"temperature_celsius"`
	BloodPressureSystolic  *uint16   `db:"blood_pressure_systolic"`
	BloodPressureDiastolic *uint16   `db:"blood_pressure_diastolic"`
	HeartRate              *uint16   `db:"heart_rate"`
	RespiratoryRate        *uint16   `db:"respiratory_rate"`
	OxygenSaturation       *uint16   `db:"oxygen_saturation"`
	WeightKg               *float64  `db:"weight_kg"`
	HeightCm               *float64  `db:"height_cm"`
	BMI                    *float64  `db:"bmi"`
	PainScore              *uint8    `db:"pain_score"`
	RecordedBy             uint64    `db:"recorded_by"`
	CreatedAt              time.Time `db:"created_at"`
}
