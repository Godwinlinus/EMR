export const LAB_PATHS = {
    laboratory: "/laboratory",
    orders: "/laboratory/orders",
    dashboard: "/laboratory/dashboard",
    labOrderDetails: "/laboratory/orders/:id",
    viewOrderResult: "/laboratory/orders/${order.id}/result"
} as const;

export const getLabOrderPath = (id: number | string) =>
    LAB_PATHS.orders + `/${id}`;