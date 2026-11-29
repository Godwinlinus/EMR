export const INVENTORY_PATHS = {
    inventory: "/inventory",
    overview: "/inventory//overview",
    items: "inventory/items",
    item: "/items/:id", 
    stockMovements: "/inventory/movements",
    lowStock: "/inventory/low-stock",
    audit: "/inventory/audit",
} as const;