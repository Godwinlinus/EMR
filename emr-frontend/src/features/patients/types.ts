export type Gender =
    | "male"
    | "female"
    | "other";

export type MaritalStatus =
    | "single"
    | "married"
    | "divorced"
    | "widowed"
    | "other";

export type PatientStatus = string;

export interface IdentifierInput {
  type: string;
  value: string;
}

export interface CreateInput {
  first_name: string;
  middle_name?: string;
  last_name: string;
  date_of_birth: string;
  gender: Gender;
  phone?: string;
  email?: string;
  address_line?: string;
  state?: string;
  lga?: string;
  blood_group?: string;
  genotype?: string;
  marital_status?: MaritalStatus;
  occupation?: string;

  emergency_contact_name?: string;
  emergency_contact_relationship?: string;
  emergency_contact_phone?: string;

  next_of_kin_name?: string;
  next_of_kin_relationship?: string;
  next_of_kin_phone?: string;

  hmo_provider?: string;
  hmo_number?: string;

  identifiers?: IdentifierInput[];

  force?: boolean;
}

export interface UpdateInput {
  phone?: string;
  email?: string;
  address_line?: string;
  state?: string;
  lga?: string;
  blood_group?: string;
  genotype?: string;
  marital_status?: MaritalStatus;
  occupation?: string;

  emergency_contact_name?: string;
  emergency_contact_relationship?: string;
  emergency_contact_phone?: string;

  next_of_kin_name?: string;
  next_of_kin_relationship?: string;
  next_of_kin_phone?: string;

  hmo_provider?: string;
  hmo_number?: string;
}

export interface ArchiveInput {
  reason: string;
}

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