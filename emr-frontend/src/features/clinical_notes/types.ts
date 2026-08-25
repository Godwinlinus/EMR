export interface CreateInput {
    patient_id: number;
    encounter_id: number;
    note_type?: string;
    content: string;
}

export interface UpdateInput {
    content: string;
}

export interface Response {
    id: number;
    patient_id: number;
    encounter_id: number;
    note_type: string;
    content: string;
    created_at: string;
    updated_at: string;
}