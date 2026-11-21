export type AppointmentStatus =
    | "scheduled"
	| "checked_in"
	| "in_progress"
    | "completed"
	| "cancelled"
	| "no_show";

export interface CreateInput {
    patient_id: number;
    provider_id: number;
    appointment_type: string;
    scheduled_start: string;
    scheduled_end: string;
    reason?: string;
}

export interface RescheduleInput {
    scheduled_start: string;
    scheduled_end: string;
}

export interface StatusInput {
    status: AppointmentStatus;
}

export interface CancelInput {
    reason: string;
}

export interface Appointments {
    id: number;
    patient_id: number;
    provider_id: number;
    appointment_type: string;
    scheduled_start: string;
    scheduled_end: string;
    status: AppointmentStatus;
    reason?: string | null;
    notes: string | null;
    cancellation_reason?: string | null;
    created_at: string;
}