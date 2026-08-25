// Package pagination provides shared page/limit parsing for list endpoints
// (spec section 25). Every large collection endpoint must use this.
package pagination

import (
	"github.com/gofiber/fiber/v2"
)

const (
	DefaultLimit = 25
	MaxLimit     = 200
)

type Params struct {
	Page   int
	Limit  int
	Offset int
}

func FromQuery(c *fiber.Ctx) Params {
	page := c.QueryInt("page", 1)
	limit := c.QueryInt("limit", DefaultLimit)

	if page < 1 {
		page = 1
	}
	if limit < 1 {
		limit = DefaultLimit
	}
	if limit > MaxLimit {
		limit = MaxLimit
	}

	return Params{
		Page:   page,
		Limit:  limit,
		Offset: (page - 1) * limit,
	}
}

func TotalPages(total int64, limit int) int {
	if limit <= 0 {
		return 0
	}
	pages := int(total) / limit
	if int(total)%limit != 0 {
		pages++
	}
	return pages
}
