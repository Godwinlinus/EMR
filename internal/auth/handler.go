package auth

import (
	"github.com/gofiber/fiber/v2"

	apperrors "emr-backend/pkg/errors"
	"emr-backend/pkg/response"
	"emr-backend/pkg/validator"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{service: service}
}

func (h *Handler) Login(c *fiber.Ctx) error {
	var req LoginRequest
	if err := c.BodyParser(&req); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(req); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	pair, err := h.service.Login(c.Context(), req.Username, req.Password, string(c.Request().Header.UserAgent()), c.IP())
	if err != nil {
		return err
	}

	return response.OK(c, "Login successful", pair)
}

func (h *Handler) Refresh(c *fiber.Ctx) error {
	var req RefreshRequest
	if err := c.BodyParser(&req); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(req); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	pair, err := h.service.Refresh(c.Context(), req.RefreshToken, string(c.Request().Header.UserAgent()), c.IP())
	if err != nil {
		return err
	}

	return response.OK(c, "Token refreshed", pair)
}

func (h *Handler) Logout(c *fiber.Ctx) error {
	var req LogoutRequest
	if err := c.BodyParser(&req); err != nil {
		return apperrors.Validation("invalid request body", nil)
	}
	if fields := validator.Struct(req); fields != nil {
		return apperrors.Validation("validation failed", fields)
	}

	if err := h.service.Logout(c.Context(), req.RefreshToken, c.IP()); err != nil {
		return err
	}

	return response.OK(c, "Logout successful", nil)
}
