import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api/auth.api"; 
import type { LoginCredentials, RefreshRequest, LogoutRequest } from "../schemas/schema";
import { useMutationWithIdempotency } from "@/hooks/useMutationWithIdempotency";

export function useLogin() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: (data: LoginCredentials, idempotencyKey?: string) => authApi.login(data, idempotencyKey),
        onSuccess: () => {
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
        mutationFn: (data: LogoutRequest, idempotencyKey?: string) => authApi.logout(data, idempotencyKey),
        onSuccess: () => {
        queryClient.clear();
        },
    });
}