import * as z from "zod";

export const createBedSchema = z.object({
    ward_name: z.string(),
    bed_number: z.string(),
});

export const createAdmissionSchema = z.object({
    patient_id: z.number(),
    bed_id: z.number(),
    provider_id: z.number(),
    admission_reason: z.string().optional(),
});

export const transferSchema = z.object({
    bed_id: z.number(),
});

export const dischargeSchema = z.object({
    discharge_summary: z.string().optional(),
});