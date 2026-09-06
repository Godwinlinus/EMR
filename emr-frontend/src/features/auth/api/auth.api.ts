import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type { AuthTokens } from "@/types/api";

import type {
    LoginCredentials,
    RefreshRequest,
    LogoutRequest

} from "../schemas/schema"



export const authApi = {
    login: (data: LoginCredentials, idempotencyKey?: string) =>
        apiClient.post<AuthTokens>(
            API_ENDPOINTS.auth.login,
            data,
            {
                idempotencyKey,
            }
        ),

    refresh: (data: RefreshRequest, idempotencyKey?: string) =>
        apiClient.post<AuthTokens>(
            API_ENDPOINTS.auth.refresh,
            data,
            {
                idempotencyKey,
            }
        ),

    logout: (data: LogoutRequest, idempotencyKey?: string) =>
        apiClient.post(
            API_ENDPOINTS.auth.logout,
            data,
            {
                idempotencyKey,
            }
        ),
}