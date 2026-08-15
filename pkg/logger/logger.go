// Package logger provides structured, leveled logging for the application.
// It must never be given passwords, JWT secrets, or raw patient PII — callers
// are responsible for redacting before logging (see spec section 29).
package logger

import (
	"os"
	"strings"

	"github.com/rs/zerolog"
)

func New(level string, env string) zerolog.Logger {
	zerolog.TimeFieldFormat = zerolog.TimeFormatUnix

	l := parseLevel(level)
	zerolog.SetGlobalLevel(l)

	var writer = os.Stdout
	if env != "production" {
		return zerolog.New(zerolog.ConsoleWriter{Out: writer, TimeFormat: "15:04:05"}).
			With().Timestamp().Logger()
	}

	return zerolog.New(writer).With().Timestamp().Logger()
}

func parseLevel(level string) zerolog.Level {
	switch strings.ToLower(level) {
	case "debug":
		return zerolog.DebugLevel
	case "info":
		return zerolog.InfoLevel
	case "warn", "warning":
		return zerolog.WarnLevel
	case "error":
		return zerolog.ErrorLevel
	default:
		return zerolog.InfoLevel
	}
}
