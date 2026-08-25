package appointments

import (
	"testing"

	apperrors "emr-backend/pkg/errors"
)

func TestParseWindowRejectsInvalidFormat(t *testing.T) {
	_, _, err := parseWindow("not-a-date", "2026-08-20T09:30:00Z")
	appErr, ok := apperrors.As(err)
	if !ok || appErr.Kind != apperrors.KindValidation {
		t.Fatalf("expected a validation AppError, got %v", err)
	}
}

func TestParseWindowRejectsEndBeforeStart(t *testing.T) {
	_, _, err := parseWindow("2026-08-20T09:30:00Z", "2026-08-20T09:00:00Z")
	appErr, ok := apperrors.As(err)
	if !ok || appErr.Kind != apperrors.KindValidation {
		t.Fatalf("expected a validation AppError, got %v", err)
	}
	if appErr.Fields["scheduled_end"] == "" {
		t.Error("expected a scheduled_end field error")
	}
}

func TestParseWindowAcceptsValidRange(t *testing.T) {
	start, end, err := parseWindow("2026-08-20T09:00:00Z", "2026-08-20T09:30:00Z")
	if err != nil {
		t.Fatalf("parseWindow() error = %v", err)
	}
	if !end.After(start) {
		t.Error("expected end to be after start")
	}
}
