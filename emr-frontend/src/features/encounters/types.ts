export type EncounterStatus =
    | "in_progress"
    | "completed"
    | "cancelled";

export interface CreateInput {
    patient_id: number;
    provider_id: number;
    encounter_type: string;
    chief_complaint?: string;
}

export interface UpdateInput {
    status?: EncounterStatus;
    chief_complaint?: string;
    notes?: string;
}

export interface Response {
    id: number;
    patient_id: number;
    provider_id: number;
    encounter_type: string;
    status: EncounterStatus;
    chief_complaint: string | null;
    start_time: string;
    end_time: string | null;
    notes: string | null;
    created_at: string;
    updated_at: string;
}