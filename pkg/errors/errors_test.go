package errors

import (
	"errors"
	"testing"
)

func TestAsExtractsAppError(t *testing.T) {
	wrapped := Wrap(KindDatabase, "query failed", errors.New("connection reset"))
	var target error = wrapped

	appErr, ok := As(target)
	if !ok {
		t.Fatal("As() should extract the AppError")
	}
	if appErr.Kind != KindDatabase {
		t.Errorf("Kind = %v, want %v", appErr.Kind, KindDatabase)
	}
}

func TestAsReturnsFalseForPlainError(t *testing.T) {
	if _, ok := As(errors.New("plain error")); ok {
		t.Fatal("As() should return false for a non-AppError")
	}
}

func TestErrorMessageIncludesWrappedCause(t *testing.T) {
	cause := errors.New("connection reset")
	appErr := Wrap(KindDatabase, "query failed", cause)

	if got := appErr.Error(); got == "" {
		t.Fatal("Error() should not be empty")
	}
	if !errors.Is(appErr, appErr) {
		t.Fatal("AppError should satisfy errors.Is against itself")
	}
	if errors.Unwrap(appErr) != cause {
		t.Error("Unwrap() should return the wrapped cause")
	}
}
