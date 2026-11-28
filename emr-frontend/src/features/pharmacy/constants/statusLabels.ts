import type { PrescriptionStatus } from "../schemas/schema";

export const STATUS_LABELS: Record<PrescriptionStatus, string> = {
    pending: "Pending",
    dispensed: "Dispensed",
    cancelled: "Cancelled",
};