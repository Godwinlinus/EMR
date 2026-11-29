export const LAB_PATHS = {
    laboratory: "/laboratory",
    orders: "/laboratory/orders",
    results: "/laboratory/results",
    labOrderDetails: "/laboratory/orders/:id",
    viewOrderResult: "/laboratory/orders/${order.id}/result"
} as const;

export const getLabOrderPath = (id: number | string) =>
    LAB_PATHS.orders + `/${id}`;