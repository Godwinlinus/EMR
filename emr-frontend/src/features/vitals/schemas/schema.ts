import { z } from "zod";

export const createVitalsSchema = z.object({
    patient_id: z
        .number()
        .int("Patient ID must be a whole number")
        .positive("Patient ID must be greater than 0"),

    encounter_id: z
        .number()
        .int("Encounter ID must be a whole number")
        .positive("Encounter ID must be greater than 0"),

    temperature_celsius: z
        .number()
        .min(25, "Temperature is too low")
        .max(45, "Temperature is too high")
        .optional(),

    blood_pressure_systolic: z
        .number()
        .int("Systolic blood pressure must be a whole number")
        .min(50, "Systolic blood pressure is too low")
        .max(300, "Systolic blood pressure is too high")
        .optional(),

    blood_pressure_diastolic: z
        .number()
        .int("Diastolic blood pressure must be a whole number")
        .min(30, "Diastolic blood pressure is too low")
        .max(200, "Diastolic blood pressure is too high")
        .optional(),

    heart_rate: z
        .number()
        .int("Heart rate must be a whole number")
        .min(20, "Heart rate is too low")
        .max(250, "Heart rate is too high")
        .optional(),

    respiratory_rate: z
        .number()
        .int("Respiratory rate must be a whole number")
        .min(5, "Respiratory rate is too low")
        .max(80, "Respiratory rate is too high")
        .optional(),

    oxygen_saturation: z
        .number()
        .min(50, "Oxygen saturation is too low")
        .max(100, "Oxygen saturation cannot exceed 100%")
        .optional(),

    weight_kg: z
        .number()
        .positive("Weight must be greater than 0")
        .max(500, "Weight is too high")
        .optional(),

    height_cm: z
        .number()
        .positive("Height must be greater than 0")
        .max(300, "Height is too high")
        .optional(),

    pain_score: z
        .number()
        .int("Pain score must be a whole number")
        .min(0, "Pain score cannot be negative")
        .max(10, "Pain score cannot exceed 10")
        .optional(),
});

export type CreateInput = z.infer<typeof createVitalsSchema>;