import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api/auth.api"; 
import type { LoginCredentials, RefreshRequest } from "../schemas/schema";
import { useMutationWithIdempotency } from "@/hooks/useMutationWithIdempotency";
import { tokenStore } from "../../../lib/auth/tokenStorage";
import { useAuthStore } from "../../../lib/auth/authStore";

export function useLogin() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: (data: LoginCredentials, idempotencyKey?: string) =>
            authApi.login(data, idempotencyKey),
        onSuccess: (data) => {
            tokenStore.setAccessToken(data.access_token);
            tokenStore.setRefreshToken(data.refresh_token);
            useAuthStore.getState().setSessionFromToken(data.access_token);

            // Clear any stale cached data from a previous session (e.g. a
            // different user on a shared device) before the app refetches
            // with the new auth context.
            queryClient.clear();
        },
    });
}

export function useRefreshToken() {
    return useMutationWithIdempotency({
        mutationFn: (data: RefreshRequest, idempotencyKey?: string) => authApi.refresh(data, idempotencyKey),
    });
}

export function useLogout() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: (_: void, idempotencyKey?: string) => {
            const refreshToken = tokenStore.getRefreshToken();
            if (!refreshToken) {
                return Promise.resolve(); // nothing to revoke, treat as already logged out
            }
            return authApi.logout({ refresh_token: refreshToken }, idempotencyKey);
        },
        onSuccess: () => {
            useAuthStore.getState().clearSession();
            queryClient.clear();
        },
    });
}