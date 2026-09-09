import type { MedicalHistoryStatus } from "./schemas/schema";

export interface Response {
    id: number;
    patient_id: number;
    condition_name: string;
    notes: string | null;
    diagnosed_date: string | null;
    status: MedicalHistoryStatus;
    created_at: string;
}