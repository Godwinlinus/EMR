import {
    useQueryClient,
} from "@tanstack/react-query";

import { usersApi } from "../api/users.api";
import type { CreateInput, SetStatusInput } from "../schemas/schema";
import { useMutationWithIdempotency } from "@/hooks/useMutationWithIdempotency";

export const usersKeys = {
    all: ["users"] as const,
    lists: () => [...usersKeys.all, "list"] as const,
    list: (params?: { page?: number; limit?: number }) =>
        [...usersKeys.lists(), params] as const,
    details: () => [...usersKeys.all, "detail"] as const,
    detail: (id: number) => [...usersKeys.details(), id] as const,
};

export function useCreateUser() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: (data: CreateInput, idempotencyKey?: string) => usersApi.create(data, idempotencyKey),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: usersKeys.lists() });
        },
    });
}

export function useUpdateUserStatus() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: ({ id, data, idempotencyKey }: { id: number; data: SetStatusInput; idempotencyKey?: string }) =>
            usersApi.updateStatus(id, data, idempotencyKey),
        onSuccess: (_result, { id }) => {
            queryClient.invalidateQueries({ queryKey: usersKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: usersKeys.lists() });
        },
    });
}