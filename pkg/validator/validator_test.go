package validator

import "testing"

type sample struct {
	Username string `validate:"required,min=3"`
	Email    string `validate:"omitempty,email"`
}

func TestStructReturnsNilForValidInput(t *testing.T) {
	fields := Struct(sample{Username: "jane", Email: "jane@example.com"})
	if fields != nil {
		t.Errorf("Struct() = %v, want nil for valid input", fields)
	}
}

func TestStructReturnsFieldErrors(t *testing.T) {
	fields := Struct(sample{Username: "jo", Email: "not-an-email"})
	if fields == nil {
		t.Fatal("Struct() should return field errors for invalid input")
	}
	if _, ok := fields["username"]; !ok {
		t.Error("expected a 'username' field error for a too-short value")
	}
	if _, ok := fields["email"]; !ok {
		t.Error("expected an 'email' field error for a malformed address")
	}
}

func TestStructMissingRequiredField(t *testing.T) {
	fields := Struct(sample{})
	if fields == nil {
		t.Fatal("Struct() should flag the missing required username")
	}
	if fields["username"] == "" {
		t.Error("expected a non-empty message for the missing username field")
	}
}
