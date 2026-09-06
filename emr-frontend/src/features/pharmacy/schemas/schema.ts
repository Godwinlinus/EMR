import { z } from "zod";

// Prescription status
export const prescriptionStatusSchema = z.enum([
    "pending",
    "dispensed",
    "cancelled",
]);

export type PrescriptionStatus = z.infer<typeof prescriptionStatusSchema>;

// Create prescription
export const createPrescriptionSchema = z.object({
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

    medication_name: z
        .string()
        .trim()
        .min(1, "Medication name is required")
        .max(200, "Medication name cannot exceed 200 characters"),

    dosage: z
        .string()
        .trim()
        .min(1, "Dosage is required")
        .max(100, "Dosage cannot exceed 100 characters"),

    frequency: z
        .string()
        .trim()
        .min(1, "Frequency is required")
        .max(100, "Frequency cannot exceed 100 characters"),

    duration: z
        .string()
        .trim()
        .max(100, "Duration cannot exceed 100 characters")
        .optional(),

    route: z
        .string()
        .trim()
        .max(50, "Route cannot exceed 50 characters")
        .optional(),

    quantity: z
        .number()
        .positive("Quantity must be greater than 0")
        .optional(),

    instructions: z
        .string()
        .trim()
        .max(1000, "Instructions cannot exceed 1000 characters")
        .optional(),
});

export type CreateInput = z.infer<typeof createPrescriptionSchema>;

// Cancel prescription
export const cancelPrescriptionSchema = z.object({
    reason: z
        .string()
        .trim()
        .min(1, "Cancellation reason is required")
        .max(500, "Cancellation reason cannot exceed 500 characters"),
});

export type Cancel = z.infer<typeof cancelPrescriptionSchema>;