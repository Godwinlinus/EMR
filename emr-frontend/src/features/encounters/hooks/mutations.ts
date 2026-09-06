import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import { encountersApi } from "../api/encounter.api";
import type { CreateInput, UpdateInput } from "../schemas/schema";
import { useMutationWithIdempotency } from "@/hooks/useMutationWithIdempotency";

export const encountersKeys = {
    all: ["encounters"] as const,
    detail: (id: number) => [...encountersKeys.all, "detail", id] as const,
    byPatient: (
        patientId: number,
        params?: { page?: number; limit?: number }
    ) => [...encountersKeys.all, "by-patient", patientId, params] as const,
};

export function useCreateEncounter() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: (data: CreateInput, idempotencyKey?: string) => encountersApi.create(data, idempotencyKey),
        onSuccess: (_result, variables) => {queryClient.invalidateQueries({
                queryKey: [...encountersKeys.all, "by-patient", variables.patient_id],
            });
        },
    });
}

export function useUpdateEncounter() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: ({ id, data }: { id: number; data: UpdateInput }, idempotencyKey?: string) =>
            encountersApi.update(id, data, idempotencyKey),
            onSuccess: (result, variables) => {
                queryClient.invalidateQueries({queryKey: encountersKeys.detail(variables.id),});
                queryClient.invalidateQueries({queryKey: [...encountersKeys.all, "by-patient", result.patient_id],});
            },
        });
}