package vitals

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

func (s *Service) Create(ctx context.Context, actorID uint64, in CreateInput, ip string) (*Vitals, error) {
	v := &Vitals{
		PatientID:              in.PatientID,
		EncounterID:            in.EncounterID,
		TemperatureCelsius:     in.TemperatureCelsius,
		BloodPressureSystolic:  in.BloodPressureSystolic,
		BloodPressureDiastolic: in.BloodPressureDiastolic,
		HeartRate:              in.HeartRate,
		RespiratoryRate:        in.RespiratoryRate,
		OxygenSaturation:       in.OxygenSaturation,
		WeightKg:               in.WeightKg,
		HeightCm:               in.HeightCm,
		PainScore:              in.PainScore,
		RecordedBy:             actorID,
	}

	if in.WeightKg != nil && in.HeightCm != nil && *in.HeightCm > 0 {
		bmi := calculateBMI(*in.WeightKg, *in.HeightCm)
		v.BMI = &bmi
	}

	created, err := s.repo.Create(ctx, v)
	if err != nil {
		return nil, err
	}

	s.audit.Log(ctx, audit.Entry{
		UserID: &actorID, Action: audit.ActionCreate, Module: "VITALS",
		EntityType: "vitals", EntityID: strconv.FormatUint(created.ID, 10),
		NewData: ToResponse(created), IPAddress: ip,
	})

	return created, nil
}

func (s *Service) ListByEncounter(ctx context.Context, encounterID uint64) ([]Vitals, error) {
	return s.repo.ListByEncounter(ctx, encounterID)
}

func (s *Service) ListByPatient(ctx context.Context, patientID uint64, limit, offset int) ([]Vitals, int64, error) {
	return s.repo.ListByPatient(ctx, patientID, limit, offset)
}

// calculateBMI uses the standard weight(kg) / height(m)^2 formula.
func calculateBMI(weightKg, heightCm float64) float64 {
	heightMeters := heightCm / 100
	return weightKg / (heightMeters * heightMeters)
}
