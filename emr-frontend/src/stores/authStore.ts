import { create } from "zustand";

import { authApi } from "@/features/auth/api/authApi";
import type { LoginCredentials } from "@/types/auth";
import { tokenStorage } from "@/lib/auth/tokenStorage";

interface AuthState {
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;

    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => Promise<void>;
    clearError: () => void;
    setAuthenticated: (value: boolean) => void;
}



export const useAuthStore = create<AuthState>((set) => ({
    isAuthenticated: tokenStorage.hasAccessToken(),
    isLoading: false,
    error: null,

    setAuthenticated: (value) => {
        set({ isAuthenticated: value });
    },

    login: async (credentials) => {
        set({
            isLoading: true,
            error: null,
        });

        try {
            const tokens = await authApi.login(credentials);

            tokenStorage.setTokens(tokens);

            set({
                isAuthenticated: true,
                isLoading: false,
                error: null,
            });
        } catch (error) {
            set({
                isAuthenticated: false,
                isLoading: false,
                error: error instanceof Error
                    ? error.message
                    : "Login failed",
            });

            throw error;
        }
    },

    logout: async () => {
        const refreshToken = tokenStorage.getRefreshToken();

        set({
            isLoading: true,
            error: null,
        });

        try {
            // The backend requires refresh_token for logout.
            if (refreshToken) {
                await authApi.logout(refreshToken);
            }
        } finally {
            // Always clear local authentication, even if the API fails.
            tokenStorage.clear();

            set({
                isAuthenticated: false,
                isLoading: false,
                error: null,
            });
        }
    },

    clearError: () => {
        set({ error: null });
    },
}));