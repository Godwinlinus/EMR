import { z } from "zod";

// Encounter status
export const encounterStatusSchema = z.enum([
    "in_progress",
    "completed",
    "cancelled",
]);

export type EncounterStatus = z.infer<typeof encounterStatusSchema>;

// Create encounter
export const createEncounterSchema = z.object({
    patient_id: z
        .number()
        .int("Patient ID must be a whole number")
        .positive("Patient ID must be greater than 0"),

    provider_id: z
        .number()
        .int("Provider ID must be a whole number")
        .positive("Provider ID must be greater than 0"),

    encounter_type: z
        .string()
        .trim()
        .min(1, "Encounter type is required")
        .max(100, "Encounter type cannot exceed 100 characters"),

    chief_complaint: z
        .string()
        .trim()
        .max(500, "Chief complaint cannot exceed 500 characters")
        .optional(),
});

export type CreateInput = z.infer<typeof createEncounterSchema>;

// Update encounter
export const updateEncounterSchema = z.object({
    status: encounterStatusSchema.optional(),

    chief_complaint: z
        .string()
        .trim()
        .max(500, "Chief complaint cannot exceed 500 characters")
        .optional(),

    notes: z
        .string()
        .trim()
        .max(2000, "Notes cannot exceed 2000 characters")
        .optional(),
});

export type UpdateInput = z.infer<typeof updateEncounterSchema>;