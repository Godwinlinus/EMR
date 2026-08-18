package inventory

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	auth := middleware.RequireAuth(jwtSecret)
	itemsView := middleware.RequirePermission("inventory.items.view")
	stockView := middleware.RequirePermission("inventory.stock.view")

	items := router.Group("/inventory-items", auth)
	items.Post("/", middleware.RequirePermission("inventory.items.create"), h.CreateItem)
	items.Get("/", itemsView, h.ListItems)
	items.Get("/:id", itemsView, h.GetItem)
	items.Get("/:id/movements", stockView, h.ListMovementsByItem)

	movements := router.Group("/stock-movements", auth)
	movements.Post("/", middleware.RequirePermission("inventory.stock.create"), h.CreateMovement)
}
