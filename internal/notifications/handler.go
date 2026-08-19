package notifications

import (
	"strconv"

	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
	apperrors "emr-backend/pkg/errors"
	"emr-backend/pkg/pagination"
	"emr-backend/pkg/response"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{service: service}
}

// List always scopes to the caller's own notifications — there is no
// permission to view someone else's, by design.
func (h *Handler) List(c *fiber.Ctx) error {
	userID := middleware.CurrentUserID(c)
	unreadOnly := c.QueryBool("unread_only", false)

	p := pagination.FromQuery(c)
	list, total, err := h.service.ListByUser(c.Context(), userID, unreadOnly, p.Limit, p.Offset)
	if err != nil {
		return err
	}

	out := make([]Response, 0, len(list))
	for i := range list {
		out = append(out, ToResponse(&list[i]))
	}

	return response.Paginated(c, "Notifications retrieved successfully", out, response.Meta{
		Page: p.Page, Limit: p.Limit, Total: total, TotalPages: pagination.TotalPages(total, p.Limit),
	})
}

func (h *Handler) MarkRead(c *fiber.Ctx) error {
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return apperrors.Validation("invalid id", nil)
	}

	userID := middleware.CurrentUserID(c)
	if err := h.service.MarkRead(c.Context(), id, userID); err != nil {
		return err
	}

	return response.OK(c, "Notification marked read", nil)
}

func (h *Handler) MarkAllRead(c *fiber.Ctx) error {
	userID := middleware.CurrentUserID(c)
	if err := h.service.MarkAllRead(c.Context(), userID); err != nil {
		return err
	}

	return response.OK(c, "All notifications marked read", nil)
}
