import type { Gender, MaritalStatus, PatientStatus } from "./schemas/schema";
export interface Response {
    id: number;
    patient_number: string;
    first_name: string;
    middle_name: string | null;
    last_name: string;
    date_of_birth: string;
    gender: Gender;
    phone: string | null;
    email: string | null;
    address_line: string | null;
    state: string | null;
    lga: string | null;
    blood_group: string | null;
    genotype: string | null;
    marital_status: MaritalStatus | null;
    occupation: string | null;

    emergency_contact_name: string | null;
    emergency_contact_relationship: string | null;
    emergency_contact_phone: string | null;

    next_of_kin_name: string | null;
    next_of_kin_relationship: string | null;
    next_of_kin_phone: string | null;

    hmo_provider: string | null;
    hmo_number: string | null;

    status: PatientStatus;
    identifiers?: Identifier[];

    created_at: string;
    updated_at: string;
}

export interface DuplicateCandidate {
    id: number;
    patient_number: string;
    first_name: string;
    last_name: string;
    date_of_birth: string;
    phone: string | null;
}

export interface Identifier {
    id?: number;
    type: string;
    value: string;
}