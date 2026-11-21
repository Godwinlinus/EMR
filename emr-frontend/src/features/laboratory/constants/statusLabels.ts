import type { OrderStatus } from "../schemas/schema";

export const STATUS_LABELS: Record<OrderStatus, string> = {
    sample_collected: "Sample Collected",
    in_progress: "In Progress",
    completed: "Completed",
    cancelled: "Cancelled",
};