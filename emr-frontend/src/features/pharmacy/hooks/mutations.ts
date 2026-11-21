import {
    useQueryClient,
} from "@tanstack/react-query";
import { pharmacyApi } from "../api/pharmacy.api";
import type { CreateInput, Cancel, PrescriptionStatus } from "../schemas/schema";
import { useMutationWithIdempotency } from "@/hooks/useMutationWithIdempotency";

export const pharmacyKeys = {
    all: ["pharmacy"] as const,
    listAll: (
        params?: {status?: PrescriptionStatus; page?: number; limit?: number}
    ) => [...pharmacyKeys.all, "list", params ] as const,
    detail: (id: number) => [...pharmacyKeys.all, "detail", id] as const,
    byPatient: (
        patientId: number,
        params?: { page?: number; limit?: number }
    ) => [...pharmacyKeys.all, "by-patient", patientId, params] as const,
    byEncounter: (encounterId: number) =>
        [...pharmacyKeys.all, "by-encounter", encounterId] as const,
};

export function useCreatePrescription() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: (data: CreateInput, idempotencyKey?: string) => pharmacyApi.create(data, idempotencyKey),
        onSuccess: (_result, variables) => {
            queryClient.invalidateQueries({
                queryKey: pharmacyKeys.byPatient(variables.patient_id),
            });
            queryClient.invalidateQueries({
                queryKey: pharmacyKeys.byEncounter(variables.encounter_id),
            });
        },
    });
}

export function useDispensePrescription() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: ({id, idempotencyKey}:{id: number; idempotencyKey?: string}) => pharmacyApi.dispense(id, idempotencyKey),
        onSuccess: (_result, variables) => {
            queryClient.invalidateQueries({ queryKey: pharmacyKeys.detail(variables.id) });
            },
    });
}

export function useCancelPrescription() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: ({ id, data, idempotencyKey }: { id: number; data: Cancel; idempotencyKey?: string }) =>
            pharmacyApi.cancel(id, data, idempotencyKey),
            onSuccess: (_result, variables) => {
                queryClient.invalidateQueries({
                    queryKey: pharmacyKeys.detail(variables.id),
                });
            },
    });
}