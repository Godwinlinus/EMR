export type DiagnosisType =
    | "primary" 
    | "secondary";

export interface CreateInput {
    patient_id: number;
    encounter_id: number;
    provider_id: number;
    diagnosis_type: DiagnosisType;
    code?: string;
    description: string;
    notes?: string;
}

export interface Response {
    id: number;
    patient_id: number;
    encounter_id: number;
    provider_id: number;
    diagnosis_type: DiagnosisType;
    code: string | null;
    description: string;
    notes: string | null;
    created_at: string;
}
