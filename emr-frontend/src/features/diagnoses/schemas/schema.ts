import { z } from "zod";

// Diagnosis type
export const diagnosisTypeSchema = z.enum([
    "primary",
    "secondary",
]);

export type DiagnosisType = z.infer<typeof diagnosisTypeSchema>;

// Create diagnosis
export const createDiagnosisSchema = z.object({
    patient_id: z
        .number()
        .int("Patient ID must be a whole number")
        .positive("Patient ID must be greater than 0"),

    encounter_id: z
        .number()
        .int("Encounter ID must be a whole number")
        .positive("Encounter ID must be greater than 0"),

    provider_id: z
        .number()
        .int("Provider ID must be a whole number")
        .positive("Provider ID must be greater than 0"),

    diagnosis_type: diagnosisTypeSchema,

    code: z
        .string()
        .trim()
        .max(50, "Diagnosis code cannot exceed 50 characters")
        .optional(),

    description: z
        .string()
        .trim()
        .min(1, "Diagnosis description is required"),

    notes: z
        .string()
        .trim()
        .max(1000, "Notes cannot exceed 1000 characters")
        .optional(),
});

export type CreateInput = z.infer<typeof createDiagnosisSchema>;