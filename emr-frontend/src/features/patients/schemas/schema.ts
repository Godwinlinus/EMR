import { z } from "zod";

// Gender
export const genderSchema = z.enum([
    "male",
    "female",
    "other",
]);

export type Gender = z.infer<typeof genderSchema>;

// Marital status
export const maritalStatusSchema = z.enum([
    "single",
    "married",
    "divorced",
    "widowed",
    "other",
]);

export type MaritalStatus = z.infer<typeof maritalStatusSchema>;

// Patient status
// Currently defined by the API as a generic string.
export const patientStatusSchema = z.string();

export type PatientStatus = z.infer<typeof patientStatusSchema>;

// Identifier
export const identifierSchema = z.object({
    type: z
        .string()
        .trim()
        .min(1, "Identifier type is required")
        .max(50, "Identifier type cannot exceed 50 characters"),

    value: z
        .string()
        .trim()
        .min(1, "Identifier value is required")
        .max(100, "Identifier value cannot exceed 100 characters"),
});

export type IdentifierInput = z.infer<typeof identifierSchema>;

// Create patient
export const createPatientSchema = z.object({
    first_name: z
        .string()
        .trim()
        .min(1, "First name is required")
        .max(100, "First name cannot exceed 100 characters"),

    middle_name: z
        .string()
        .trim()
        .max(100, "Middle name cannot exceed 100 characters")
        .optional(),

    last_name: z
        .string()
        .trim()
        .min(1, "Last name is required")
        .max(100, "Last name cannot exceed 100 characters"),

    date_of_birth: z
        .string()
        .trim()
        .min(1, "Date of birth is required"),

    gender: genderSchema,

    phone: z
        .string()
        .trim()
        .max(30, "Phone number cannot exceed 30 characters")
        .optional(),

    email: z
        .string()
        .trim()
        .email("Invalid email address")
        .optional(),

    address_line: z
        .string()
        .trim()
        .max(255, "Address cannot exceed 255 characters")
        .optional(),

    state: z
        .string()
        .trim()
        .max(100, "State cannot exceed 100 characters")
        .optional(),

    lga: z
        .string()
        .trim()
        .max(100, "LGA cannot exceed 100 characters")
        .optional(),

    blood_group: z
        .string()
        .trim()
        .max(10, "Blood group cannot exceed 10 characters")
        .optional(),

    genotype: z
        .string()
        .trim()
        .max(10, "Genotype cannot exceed 10 characters")
        .optional(),

    marital_status: maritalStatusSchema.optional(),

    occupation: z
        .string()
        .trim()
        .max(100, "Occupation cannot exceed 100 characters")
        .optional(),

    emergency_contact_name: z
        .string()
        .trim()
        .max(200, "Emergency contact name cannot exceed 200 characters")
        .optional(),

    emergency_contact_relationship: z
        .string()
        .trim()
        .max(100, "Relationship cannot exceed 100 characters")
        .optional(),

    emergency_contact_phone: z
        .string()
        .trim()
        .max(30, "Phone number cannot exceed 30 characters")
        .optional(),

    next_of_kin_name: z
        .string()
        .trim()
        .max(200, "Next of kin name cannot exceed 200 characters")
        .optional(),

    next_of_kin_relationship: z
        .string()
        .trim()
        .max(100, "Relationship cannot exceed 100 characters")
        .optional(),

    next_of_kin_phone: z
        .string()
        .trim()
        .max(30, "Phone number cannot exceed 30 characters")
        .optional(),

    hmo_provider: z
        .string()
        .trim()
        .max(200, "HMO provider cannot exceed 200 characters")
        .optional(),

    hmo_number: z
        .string()
        .trim()
        .max(100, "HMO number cannot exceed 100 characters")
        .optional(),

    identifiers: z
        .array(identifierSchema)
        .optional(),

    force: z
        .boolean()
        .optional(),
});

export type CreateInput = z.infer<typeof createPatientSchema>;

// Update patient
export const updatePatientSchema = z.object({
    phone: z
        .string()
        .trim()
        .max(30, "Phone number cannot exceed 30 characters")
        .optional(),

    email: z
        .string()
        .trim()
        .email("Invalid email address")
        .optional(),

    address_line: z
        .string()
        .trim()
        .max(255, "Address cannot exceed 255 characters")
        .optional(),

    state: z
        .string()
        .trim()
        .max(100, "State cannot exceed 100 characters")
        .optional(),

    lga: z
        .string()
        .trim()
        .max(100, "LGA cannot exceed 100 characters")
        .optional(),

    blood_group: z
        .string()
        .trim()
        .max(10, "Blood group cannot exceed 10 characters")
        .optional(),

    genotype: z
        .string()
        .trim()
        .max(10, "Genotype cannot exceed 10 characters")
        .optional(),

    marital_status: maritalStatusSchema.optional(),

    occupation: z
        .string()
        .trim()
        .max(100, "Occupation cannot exceed 100 characters")
        .optional(),

    emergency_contact_name: z
        .string()
        .trim()
        .max(200, "Emergency contact name cannot exceed 200 characters")
        .optional(),

    emergency_contact_relationship: z
        .string()
        .trim()
        .max(100, "Relationship cannot exceed 100 characters")
        .optional(),

    emergency_contact_phone: z
        .string()
        .trim()
        .max(30, "Phone number cannot exceed 30 characters")
        .optional(),

    next_of_kin_name: z
        .string()
        .trim()
        .max(200, "Next of kin name cannot exceed 200 characters")
        .optional(),

    next_of_kin_relationship: z
        .string()
        .trim()
        .max(100, "Relationship cannot exceed 100 characters")
        .optional(),

    next_of_kin_phone: z
        .string()
        .trim()
        .max(30, "Phone number cannot exceed 30 characters")
        .optional(),

    hmo_provider: z
        .string()
        .trim()
        .max(200, "HMO provider cannot exceed 200 characters")
        .optional(),

    hmo_number: z
        .string()
        .trim()
        .max(100, "HMO number cannot exceed 100 characters")
        .optional(),
});

export type UpdateInput = z.infer<typeof updatePatientSchema>;

// Archive patient
export const archivePatientSchema = z.object({
    reason: z
        .string()
        .trim()
        .min(1, "Archive reason is required")
        .max(500, "Archive reason cannot exceed 500 characters"),
});

export type ArchiveInput = z.infer<typeof archivePatientSchema>;