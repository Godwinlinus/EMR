import { z } from "zod";

// Create clinical note
export const createSchema = z.object({
    patient_id: z
        .number()
        .int("Patient ID must be a whole number")
        .positive("Patient ID must be greater than 0"),

    encounter_id: z
        .number()
        .int("Encounter ID must be a whole number")
        .positive("Encounter ID must be greater than 0"),

    note_type: z
        .string()
        .trim()
        .max(100, "Note type cannot exceed 100 characters")
        .optional(),

    content: z
        .string()
        .trim()
        .min(1, "Note content is required"),
});

export type CreateInput = z.infer<typeof createSchema>;

// Update clinical note
export const updateSchema = z.object({
    content: z
        .string()
        .trim()
        .min(1, "Note content is required"),
});

export type UpdateInput = z.infer<typeof updateSchema>;