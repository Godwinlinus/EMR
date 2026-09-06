import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import { patientsApi } from "../api/patients.api";
import type { CreateInput, UpdateInput, ArchiveInput } from "../schemas/schema";
import { useMutationWithIdempotency } from "@/hooks/useMutationWithIdempotency";

export const patientsKeys = {
    all: ["patients"] as const,
    detail: (id: number) => [...patientsKeys.all, "detail", id] as const,
    search: (params?: {
        search?: string;
        page?: number;
        limit?: number;
        include_archived?: boolean;
    }) => [...patientsKeys.all, "search", params] as const,
};

export function useCreatePatient() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: (data: CreateInput, idempotencyKey?: string) => patientsApi.create(data, idempotencyKey),
        onSuccess: () => {
            // Patient creation affects the search/list results, but there's no
            // single patient_id to scope to yet — invalidate all search results.
            queryClient.invalidateQueries({
                queryKey: [...patientsKeys.all, "search"],
            });
        },
    });
}

export function useUpdatePatient() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: ({ id, data, idempotencyKey }: { id: number; data: UpdateInput; idempotencyKey?: string }) =>
            patientsApi.update(id, data, idempotencyKey),
        onSuccess: (_result, variables) => {
            queryClient.invalidateQueries({
                queryKey: patientsKeys.detail(variables.id),
            });
            queryClient.invalidateQueries({
                queryKey: [...patientsKeys.all, "search"],
            });
        },
    });
}

export function useArchivePatient() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: ({ id, data, idempotencyKey }: { id: number; data: ArchiveInput; idempotencyKey?: string }) =>
            patientsApi.archive(id, data, idempotencyKey),
        onSuccess: (_result, variables) => {
            queryClient.invalidateQueries({
                queryKey: patientsKeys.detail(variables.id),
            });
            queryClient.invalidateQueries({
                queryKey: [...patientsKeys.all, "search"],
            });
        },
    });
}