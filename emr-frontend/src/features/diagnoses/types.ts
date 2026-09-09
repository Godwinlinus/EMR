import type { DiagnosisType } from "./schemas/schema";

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
