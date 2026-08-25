export type MedicalHistoryStatus =
    | "resolved"
    | "archived";

export interface CreateInput {
    patient_id: number;
    condition_name: string;
    notes?: string;
    diagnosed_date?: string;
}

export interface StatusInput {
    status: MedicalHistoryStatus;
    reason?: string;
}

export interface Response {
    id: number;
    patient_id: number;
    condition_name: string;
    notes: string | null;
    diagnosed_date: string | null;
    status: MedicalHistoryStatus;
    created_at: string;
}