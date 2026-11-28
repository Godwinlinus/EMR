import type { InvoiceStatus } from "../schemas/schema";

export const STATUS_LABELS: Record<InvoiceStatus, string> = {
    unpaid: "Unpaid",
    partially_paid: "Partially paid",
    paid: "Paid",
    cancelled: "Cancelled"
};