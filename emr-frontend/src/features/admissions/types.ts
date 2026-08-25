export type BedStatus =
    | "available"
    | "occupied"
    | "maintenance";

export type AdmissionStatus =
    | "admitted"
    | "discharged";

export interface CreateBed {
    ward_name: string;
    bed_number: string;
}

export interface CreateInput {
    patient_id: number;
    bed_id: number;
    provider_id: number;
    admission_reason?: string;
}

export interface TransferInput {
    bed_id: number;
}

export interface BedResponse {
    id: number;
    ward_name: string;
    bed_number: string;
    status: BedStatus;
}

export interface Response {
    id: number;
    patient_id: number;
    bed_id: number;
    provider_id: number;
    admission_reason: string | null;
    status: AdmissionStatus;
    admitted_at: string;
    discharged_at: string | null;
    discharge_summary: string | null;
    discharged_by: number | null;
    created_at: string;
    updated_at: string;
}

export interface DischargeInput {
    discharge_summary?: string; 
}