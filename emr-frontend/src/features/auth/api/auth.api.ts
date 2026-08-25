import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type { AuthTokens } from "@/types/api";

import type {
    LoginCredentials,
    RefreshRequest,
    LogoutRequest

} from "../types"



export const auhtApi = {
    login: (data: LoginCredentials) =>
        apiClient.post<AuthTokens>(
            API_ENDPOINTS.auth.login,
            data
    ),

    refresh: (data: RefreshRequest) =>
        apiClient.post<AuthTokens>(
            API_ENDPOINTS.auth.refresh,
            data
    ),

    logout: (data: LogoutRequest) =>
        apiClient.post(
            API_ENDPOINTS.auth.logout,
            data
    ),
}