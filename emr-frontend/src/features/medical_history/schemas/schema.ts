import { z } from "zod";

// Medical history status
export const medicalHistoryStatusSchema = z.enum([
    "resolved",
    "archived",
]);

export type MedicalHistoryStatus = z.infer<
    typeof medicalHistoryStatusSchema
>;

// Create medical history
export const createMedicalHistorySchema = z.object({
    patient_id: z
        .number()
        .int("Patient ID must be a whole number")
        .positive("Patient ID must be greater than 0"),

    condition_name: z
        .string()
        .trim()
        .min(1, "Condition name is required")
        .max(200, "Condition name cannot exceed 200 characters"),

    notes: z
        .string()
        .trim()
        .max(1000, "Notes cannot exceed 1000 characters")
        .optional(),

    diagnosed_date: z
        .string()
        .trim()
        .optional(),
});

export type CreateInput = z.infer<typeof createMedicalHistorySchema>;

// Update medical history status
export const statusInputSchema = z.object({
    status: medicalHistoryStatusSchema,

    reason: z
        .string()
        .trim()
        .max(500, "Reason cannot exceed 500 characters")
        .optional(),
});

export type StatusInput = z.infer<typeof statusInputSchema>;