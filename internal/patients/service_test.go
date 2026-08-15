package patients

import (
	"context"
	"testing"
	"time"

	apperrors "emr-backend/pkg/errors"
)

// These two validation rules run before any repository/database access in
// Service.Create, so they're safe to exercise with a service that has no
// real DB behind it — the nil repo/audit fields are simply never touched.

func TestCreateRejectsInvalidDateFormat(t *testing.T) {
	s := NewService(nil, nil)

	_, _, err := s.Create(context.Background(), 1, CreateInput{
		FirstName:   "Jane",
		LastName:    "Doe",
		DateOfBirth: "15-08-2026", // wrong format, spec requires YYYY-MM-DD
		Gender:      GenderFemale,
	}, "127.0.0.1")

	appErr, ok := apperrors.As(err)
	if !ok {
		t.Fatalf("expected an AppError, got %v", err)
	}
	if appErr.Kind != apperrors.KindValidation {
		t.Errorf("Kind = %v, want %v", appErr.Kind, apperrors.KindValidation)
	}
}

func TestCreateRejectsFutureDateOfBirth(t *testing.T) {
	s := NewService(nil, nil)

	futureDOB := time.Now().AddDate(0, 0, 1).Format("2006-01-02")
	_, _, err := s.Create(context.Background(), 1, CreateInput{
		FirstName:   "Jane",
		LastName:    "Doe",
		DateOfBirth: futureDOB,
		Gender:      GenderFemale,
	}, "127.0.0.1")

	appErr, ok := apperrors.As(err)
	if !ok {
		t.Fatalf("expected an AppError, got %v", err)
	}
	if appErr.Kind != apperrors.KindValidation {
		t.Errorf("Kind = %v, want %v", appErr.Kind, apperrors.KindValidation)
	}
	if appErr.Fields["date_of_birth"] == "" {
		t.Error("expected a date_of_birth field error")
	}
}
