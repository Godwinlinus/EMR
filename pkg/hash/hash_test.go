package hash

import "testing"

func TestPasswordRoundTrip(t *testing.T) {
	hashed, err := Password("Sup3rSecret!")
	if err != nil {
		t.Fatalf("Password() error = %v", err)
	}
	if hashed == "Sup3rSecret!" {
		t.Fatal("Password() must not return the plaintext password")
	}
	if !VerifyPassword(hashed, "Sup3rSecret!") {
		t.Fatal("VerifyPassword() should accept the correct password")
	}
}

func TestVerifyPasswordRejectsWrongPassword(t *testing.T) {
	hashed, err := Password("correct-horse-battery-staple")
	if err != nil {
		t.Fatalf("Password() error = %v", err)
	}
	if VerifyPassword(hashed, "wrong-password") {
		t.Fatal("VerifyPassword() must reject an incorrect password")
	}
}

func TestPasswordProducesDifferentHashesForSameInput(t *testing.T) {
	h1, _ := Password("same-input")
	h2, _ := Password("same-input")
	if h1 == h2 {
		t.Fatal("bcrypt should salt each hash so identical inputs produce different hashes")
	}
}
