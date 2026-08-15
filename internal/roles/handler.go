package roles

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/pkg/response"
)

type Handler struct {
	repo *Repository
}

func NewHandler(repo *Repository) *Handler {
	return &Handler{repo: repo}
}

func (h *Handler) ListRoles(c *fiber.Ctx) error {
	list, err := h.repo.ListRoles(c.Context())
	if err != nil {
		return err
	}
	return response.OK(c, "Roles retrieved successfully", list)
}

func (h *Handler) ListPermissions(c *fiber.Ctx) error {
	list, err := h.repo.ListPermissions(c.Context())
	if err != nil {
		return err
	}
	return response.OK(c, "Permissions retrieved successfully", list)
}
