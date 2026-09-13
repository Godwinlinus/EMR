export type Severity = 
    | "mild"
    | "moderate"
    | "severe";

export type Status = 
    | "active"
    | "archived";

export interface CreateInput {
    patient_id: number;
    allergen: string;
    reaction?: string;
    severity?: string;
    Notes?: string;
}

export interface ArchiveInput {
    reason: string;
}

export interface Response {
    id: number;
    patient_id: number;
    allergen: string;
    reaction?: string | null;
    severity?: Severity;
    notes?: string | null;
    status: Status;
    created_at: string;
}