import { z } from "zod";

export const statusSchema = z.enum([
  "scheduled",
  "checked_in",
  "in_progress",
  "completed",
  "cancelled",
  "no_show",
]);

export const createAppointmentSchema = z.object({
  patient_id: z.number(),
  provider_id: z.number(),
  appointment_type: z.string(),
  scheduled_start: z.string(),
  scheduled_end: z.string(),
  reason: z.string().optional(),
});

export const rescheduleAppointmentSchema = z.object({
  scheduled_start: z.string(),
  scheduled_end: z.string(),
});

export const statusInputSchema = z.object({
  status: statusSchema,
});

export const cancelAppointmentSchema = z.object({
  reason: z.string(),
});