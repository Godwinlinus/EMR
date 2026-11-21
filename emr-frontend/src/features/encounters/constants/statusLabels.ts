import type { EncounterStatus } from "../schemas/schema";

export const STATUS_LABELS: Record<EncounterStatus, string> = {
    in_progress: "In progress",
    completed: "Completed",
    cancelled: "Cancelled",
};