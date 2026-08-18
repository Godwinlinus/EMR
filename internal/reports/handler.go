package reports

import (
	"time"

	"github.com/gofiber/fiber/v2"

	apperrors "emr-backend/pkg/errors"
	"emr-backend/pkg/response"
)

type Handler struct {
	repo *Repository
}

func NewHandler(repo *Repository) *Handler {
	return &Handler{repo: repo}
}

func (h *Handler) PatientsSummary(c *fiber.Ctx) error {
	from, to, err := parseDateRange(c)
	if err != nil {
		return err
	}

	summary, err := h.repo.PatientsSummary(c.Context(), from, to)
	if err != nil {
		return err
	}

	return response.OK(c, "Patients summary retrieved successfully", summary)
}

func (h *Handler) AppointmentsSummary(c *fiber.Ctx) error {
	from, to, err := parseDateRange(c)
	if err != nil {
		return err
	}

	summary, err := h.repo.AppointmentsSummary(c.Context(), from, to)
	if err != nil {
		return err
	}

	return response.OK(c, "Appointments summary retrieved successfully", summary)
}

func (h *Handler) RevenueSummary(c *fiber.Ctx) error {
	from, to, err := parseDateRange(c)
	if err != nil {
		return err
	}

	summary, err := h.repo.RevenueSummary(c.Context(), from, to)
	if err != nil {
		return err
	}

	return response.OK(c, "Revenue summary retrieved successfully", summary)
}

// parseDateRange reads required ?from=&to= (YYYY-MM-DD) query params. The
// "to" date is inclusive of that whole day, so the underlying query uses it
// as an exclusive upper bound one day later — same day-boundary convention
// as appointments.ListByProvider.
func parseDateRange(c *fiber.Ctx) (time.Time, time.Time, error) {
	fromParam := c.Query("from")
	toParam := c.Query("to")
	if fromParam == "" || toParam == "" {
		return time.Time{}, time.Time{}, apperrors.Validation("validation failed", map[string]string{
			"from": "required (YYYY-MM-DD)", "to": "required (YYYY-MM-DD)",
		})
	}

	from, err := time.Parse("2006-01-02", fromParam)
	if err != nil {
		return time.Time{}, time.Time{}, apperrors.Validation("invalid from date", map[string]string{"from": "must be YYYY-MM-DD"})
	}
	toDay, err := time.Parse("2006-01-02", toParam)
	if err != nil {
		return time.Time{}, time.Time{}, apperrors.Validation("invalid to date", map[string]string{"to": "must be YYYY-MM-DD"})
	}
	to := toDay.Add(24 * time.Hour)

	if to.Before(from) {
		return time.Time{}, time.Time{}, apperrors.Validation("validation failed", map[string]string{"to": "must not be before from"})
	}

	return from, to, nil
}
