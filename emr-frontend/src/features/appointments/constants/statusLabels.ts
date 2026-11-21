import type { AppointmentStatus } from "../types";

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
    scheduled: "Scheduled",
    checked_in: "Checked in",
    in_progress: "In progress",
    completed: "Completed",
    cancelled: "Cancelled",
    no_show: "No show",
};