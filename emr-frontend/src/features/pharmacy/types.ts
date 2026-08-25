export interface CreateInput {
    patient_id: number;
    encounter_id: number;
    provider_id: number;
    medication_name: string;
    dosage: string;
    frequency: string;
    duration?: string;
    route?: string;
    quantity?: number;
    instructions?: string;
}

export interface Cancel {
    reason: string;
}

export interface Response {
    id: number;
    patient_id: number;
    encounter_id: number;
    provider_id: number;
    medication_name: string;
    dosage: string;
    frequency: string;
    duration: string | null;
    route: string | null;
    quantity: number | null;
    instructions: string | null;
    status: PrescriptionStatus;
    dispensed_at: string | null;
    dispensed_by: number | null;
    cancellation_reason: string | null;
    created_at: string;
    updated_at: string;
}

export type PrescriptionStatus = string;