import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type { AuthTokens } from "@/types/api";

import type {
    LoginCredentials,
    RefreshRequest,
    LogoutRequest
} from "../schemas/schema"

interface AuthTokensEnvelope {
    success: true;
    message: string;
    data: AuthTokens;
}

export const authApi = {
    login: async (data: LoginCredentials, idempotencyKey?: string) => {
        const response = await apiClient.post<AuthTokensEnvelope> (
            API_ENDPOINTS.auth.login,
            data,
            {
                idempotencyKey,
            },
        );
        return response.data;
    },

    refresh: async (data: RefreshRequest, idempotencyKey?: string) => {
        const response = await apiClient.post<AuthTokensEnvelope>(
            API_ENDPOINTS.auth.refresh,
            data,
            {
                idempotencyKey,
            }
        );
        return response.data;
    },

    logout: (data: LogoutRequest, idempotencyKey?: string) =>
        apiClient.post(
            API_ENDPOINTS.auth.logout,
            data,
            {
                idempotencyKey,
            }
        ),
}