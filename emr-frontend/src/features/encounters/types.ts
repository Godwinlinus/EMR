import type { EncounterStatus } from "./schemas/schema";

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