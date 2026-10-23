package laboratory

import (
	"github.com/gofiber/fiber/v2"

	"emr-backend/middleware"
)

func RegisterRoutes(router fiber.Router, h *Handler, jwtSecret string) {
	auth := middleware.RequireAuth(jwtSecret)
	ordersView := middleware.RequirePermission("lab.orders.view")
	resultsView := middleware.RequirePermission("lab.results.view")

	router.Get("/patients/:patientId/lab-orders", auth, ordersView, h.ListOrdersByPatient)
	router.Get("/encounters/:encounterId/lab-orders", auth, ordersView, h.ListOrdersByEncounter)
	router.Get("/patients/:patientId/lab-results", auth, resultsView, h.ListResultsByPatient)

	orders := router.Group("/lab-orders", auth)
	orders.Post("/", middleware.RequirePermission("lab.orders.create"), h.CreateOrder)
	orders.Get("/", ordersView, h.ListOrders)
	orders.Get("/:id", ordersView, h.GetOrder)
	orders.Patch("/:id/status", middleware.RequirePermission("lab.orders.update"), h.SetOrderStatus)
	orders.Get("/:orderId/results", resultsView, h.ListResultsByOrder)

	results := router.Group("/lab-results", auth)
	results.Post("/", middleware.RequirePermission("lab.results.create"), h.CreateResult)
}
