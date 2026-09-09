import { z } from "zod";

// Priority
export const prioritySchema = z.enum([
    "routine",
    "urgent",
]);

export type Priority = z.infer<typeof prioritySchema>;

// Order status
export const orderStatusSchema = z.enum([
    "sample_collected",
    "in_progress",
    "completed",
    "cancelled",
]);

export type OrderStatus = z.infer<typeof orderStatusSchema>;

// Abnormal flag
export const abnormalFlagSchema = z.enum([
    "normal",
    "abnormal",
    "critical",
]);

export type AbnormalFlag = z.infer<typeof abnormalFlagSchema>;

// Create laboratory order
export const createOrderSchema = z.object({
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

    test_name: z
        .string()
        .trim()
        .min(1, "Test name is required")
        .max(200, "Test name cannot exceed 200 characters"),

    test_code: z
        .string()
        .trim()
        .max(50, "Test code cannot exceed 50 characters")
        .optional(),

    priority: prioritySchema.optional(),

    notes: z
        .string()
        .trim()
        .max(1000, "Notes cannot exceed 1000 characters")
        .optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

// Update laboratory order status
export const orderStatusInputSchema = z.object({
    status: orderStatusSchema,

    reason: z
        .string()
        .trim()
        .max(500, "Reason cannot exceed 500 characters")
        .optional(),
});

export type OrderStatusInput = z.infer<typeof orderStatusInputSchema>;

// Create laboratory result
export const createResultSchema = z.object({
    lab_order_id: z
        .number()
        .int("Lab order ID must be a whole number")
        .positive("Lab order ID must be greater than 0"),

    result_value: z
        .string()
        .trim()
        .min(1, "Result value is required"),

    unit: z
        .string()
        .trim()
        .max(50, "Unit cannot exceed 50 characters")
        .optional(),

    reference_range: z
        .string()
        .trim()
        .max(100, "Reference range cannot exceed 100 characters")
        .optional(),

    abnormal_flag: abnormalFlagSchema.optional(),

    notes: z
        .string()
        .trim()
        .max(1000, "Notes cannot exceed 1000 characters")
        .optional(),
});

export type CreateResultInput = z.infer<typeof createResultSchema>;