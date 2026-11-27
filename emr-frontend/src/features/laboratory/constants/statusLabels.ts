import type { OrderStatus, OrderStatusInput } from "../schemas/schema";

export const STATUS_LABELS: Record<OrderStatus, string> = {
    sample_collected: "Sample Collected",
    in_progress: "In Progress",
    completed: "Completed",
    cancelled: "Cancelled",
};

// status allowed on the front end are only sample collected and cancel. completed is automatically done when results are recorded.
export const STATUS_OPTIONS: { value: OrderStatusInput["status"]; label: string }[] = [
    { value: "sample_collected", label: "Sample Collected" },
    { value: "cancelled", label: "Cancelled" },
];