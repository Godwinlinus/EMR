import { z } from "zod";

// User status
export const userStatusSchema = z.enum([
    "active",
    "inactive",
    "suspended",
]);

export type UserStatus = z.infer<typeof userStatusSchema>;

// Create user
export const createUserSchema = z.object({
    username: z
        .string()
        .trim()
        .min(3, "Username must be at least 3 characters")
        .max(50, "Username cannot exceed 50 characters"),

    email: z
        .string()
        .trim()
        .email("Invalid email address")
        .optional(),

    password: z
        .string()
        .min(8, "Password must be at least 8 characters"),

    full_name: z
        .string()
        .trim()
        .min(1, "Full name is required")
        .max(200, "Full name cannot exceed 200 characters"),

    phone: z
        .string()
        .trim()
        .max(30, "Phone number cannot exceed 30 characters")
        .optional(),

    role_ids: z
        .array(
            z
                .number()
                .int("Role ID must be a whole number")
                .positive("Role ID must be greater than 0")
        )
        .min(1, "At least one role is required"),
});

export type CreateInput = z.infer<typeof createUserSchema>;

// Set user status
export const setStatusSchema = z.object({
    status: userStatusSchema,
});

export type SetStatusInput = z.infer<typeof setStatusSchema>;