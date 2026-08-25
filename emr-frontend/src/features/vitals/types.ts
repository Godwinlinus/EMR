export interface CreateInput {
    patient_id: number;
    encounter_id: number;
    temperature_celsius?: number;
    blood_pressure_systolic?: number;
    blood_pressure_diastolic?: number;
    heart_rate?: number;
    respiratory_rate?: number;
    oxygen_saturation?: number;
    weight_kg?: number;
    height_cm?: number;
    pain_score?: number;
}

export interface Response {
    id: number;
    patient_id: number;
    encounter_id: number;
    temperature_celsius: number | null;
    blood_pressure_systolic: number | null;
    blood_pressure_diastolic: number | null;
    heart_rate: number | null;
    respiratory_rate: number | null;
    oxygen_saturation: number | null;
    weight_kg: number | null;
    height_cm: number | null;
    bmi: number | null;
    pain_score: number | null;
    created_at: string;
}