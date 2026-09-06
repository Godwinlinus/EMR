import { z } from "zod";

export const severitySchema = z.enum([
    "mild",
    "moderate",
    "severe",
]);

export const createAllergySchema = z.object({
    patient_id: z.number().int().positive(),
    allergen: z.string().min(1, "Allergen is required"),
    reaction: z.string().optional(),
    severity: severitySchema.optional(),
    notes: z.string().optional(),
});

export const archiveAllergySchema = z.object({
    reason: z.string().min(1, "Archive reason is required"),
});