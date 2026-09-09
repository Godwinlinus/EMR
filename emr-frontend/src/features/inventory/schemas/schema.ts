import { z } from "zod";

// Movement type
export const movementTypeSchema = z.enum([
    "receipt",
    "issue",
    "adjustment",
]);

export type MovementType = z.infer<typeof movementTypeSchema>;

// Item status
// The backend currently defines this as a string,
// so there is no useful enum to constrain it to yet.
export const itemStatusSchema = z.string();

export type ItemStatus = z.infer<typeof itemStatusSchema>;

// Create inventory item
export const createItemSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Item name is required")
        .max(200, "Item name cannot exceed 200 characters"),

    category: z
        .string()
        .trim()
        .max(100, "Category cannot exceed 100 characters")
        .optional(),

    unit: z
        .string()
        .trim()
        .max(50, "Unit cannot exceed 50 characters")
        .optional(),

    reorder_level: z
        .number()
        .nonnegative("Reorder level cannot be negative")
        .optional(),
});

export type CreateItemInput = z.infer<typeof createItemSchema>;

// Create inventory movement
export const createMovementSchema = z.object({
    item_id: z
        .number()
        .int("Item ID must be a whole number")
        .positive("Item ID must be greater than 0"),

    type: movementTypeSchema,

    quantity: z
        .number()
        .positive("Quantity must be greater than 0"),

    reason: z
        .string()
        .trim()
        .max(500, "Reason cannot exceed 500 characters")
        .optional(),
});

export type CreateMovementInput = z.infer<typeof createMovementSchema>;