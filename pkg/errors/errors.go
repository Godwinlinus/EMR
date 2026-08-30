// Package errors defines typed application errors that handlers translate into
// consistent HTTP responses, so services never need to know about HTTP status codes.
package errors

import (
	"errors"
	"fmt"
)

type Kind string

const (
	KindNotFound     Kind = "NOT_FOUND"
	KindUnauthorized Kind = "UNAUTHORIZED"
	KindForbidden    Kind = "FORBIDDEN"
	KindValidation   Kind = "VALIDATION"
	KindConflict     Kind = "CONFLICT"
	KindDatabase     Kind = "DATABASE"
	KindInternal     Kind = "INTERNAL"
	KindRateLimited  Kind = "RATE_LIMITED"
)

// AppError is the typed error every service/repository should return for
// conditions the handler layer needs to react to differently.
type AppError struct {
	Kind    Kind
	Message string
	Fields  map[string]string // field-level validation errors, e.g. {"phone": "required"}
	Err     error             // wrapped cause, never sent to the client
}

func (e *AppError) Error() string {
	if e.Err != nil {
		return fmt.Sprintf("%s: %s: %v", e.Kind, e.Message, e.Err)
	}
	return fmt.Sprintf("%s: %s", e.Kind, e.Message)
}

func (e *AppError) Unwrap() error {
	return e.Err
}

func New(kind Kind, message string) *AppError {
	return &AppError{Kind: kind, Message: message}
}

func Wrap(kind Kind, message string, err error) *AppError {
	return &AppError{Kind: kind, Message: message, Err: err}
}

func NotFound(message string) *AppError {
	return New(KindNotFound, message)
}

func Unauthorized(message string) *AppError {
	return New(KindUnauthorized, message)
}

func Forbidden(message string) *AppError {
	return New(KindForbidden, message)
}

func TooManyRequests(message string) *AppError {
	return New(KindRateLimited, message)
}

func Conflict(message string) *AppError {
	return New(KindConflict, message)
}

func Internal(message string, err error) *AppError {
	return Wrap(KindInternal, message, err)
}

func Database(message string, err error) *AppError {
	return Wrap(KindDatabase, message, err)
}

func Validation(message string, fields map[string]string) *AppError {
	return &AppError{Kind: KindValidation, Message: message, Fields: fields}
}

// As extracts an *AppError from err, if present.
func As(err error) (*AppError, bool) {
	var appErr *AppError
	if errors.As(err, &appErr) {
		return appErr, true
	}
	return nil, false
}
