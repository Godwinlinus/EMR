// Package hash wraps bcrypt so no other package touches raw password bytes
// directly (spec section 10/45: never store or log plaintext passwords).
package hash

import "golang.org/x/crypto/bcrypt"

const cost = 12

func Password(plain string) (string, error) {
	b, err := bcrypt.GenerateFromPassword([]byte(plain), cost)
	if err != nil {
		return "", err
	}
	return string(b), nil
}

func VerifyPassword(hash, plain string) bool {
	return bcrypt.CompareHashAndPassword([]byte(hash), []byte(plain)) == nil
}
