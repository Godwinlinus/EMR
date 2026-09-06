import { z } from "zod";

export const loginCredentialsSchema = z.object({
    username: z.string().min(1, "Username is required"),
    password: z.string().min(1, "Password is required"),
});

export type LoginCredentials = z.infer<typeof loginCredentialsSchema>;

export const refreshRequestSchema = z.object({
    refresh_token: z.string().min(1, "Refresh token is required"),
});

export type RefreshRequest = z.infer<typeof refreshRequestSchema>;

export const logoutRequestSchema = z.object({
    refresh_token: z.string().min(1, "Refresh token is required"),
});

export type LogoutRequest = z.infer<typeof logoutRequestSchema>;