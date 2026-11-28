export const BILLING_PATHS = {
    billing: "/billing",
    invoices: "/billing/invoices",
    viewInvoice: "/biiling/invoice/:id",
    payments: "/billing/payments"
} as const;

export const getInvoicePath = (id: number | string) =>
    BILLING_PATHS.invoices + `/${id}`;