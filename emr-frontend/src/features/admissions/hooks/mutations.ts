import { useQueryClient } from "@tanstack/react-query";
import { admissionsApi } from "../api/admission.api";
import type { CreateInput, TransferInput, DischargeInput, AdmissionStatus } from "../types";
import { useMutationWithIdempotency } from "@/hooks/useMutationWithIdempotency";

export const admissionsKeys = {
    all: ["admissions"] as const,
    listAll: (param?: {status?: AdmissionStatus; page?: number; limit?: number }) =>
        [...admissionsKeys.all, "list", param ] as const,
    beds: () => [...admissionsKeys.all, "beds"] as const,
    admission: (id: number) => [...admissionsKeys.all, "detail", id] as const,
    byPatient: (patientId: number, params?: { page?: number; limit?: number }) =>
        [...admissionsKeys.all, "by-patient", patientId, params] as const,
    byStatus: (status?: string) => 
        [...admissionsKeys.all, "by-status", status] as const,
};

export const useCreateBed = () => {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: admissionsApi.createBed,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: admissionsKeys.beds() });
        },
    });
};

export const useCreateAdmission = () => {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: (data: CreateInput, idempotencyKey) =>
            admissionsApi.create(data, idempotencyKey),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: admissionsKeys.all });
        },
    });
};

export const useTransferAdmission = () => {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: ({ id, data }: { id: number; data: TransferInput }, idempotencyKey) =>
            admissionsApi.transfer(id, data, idempotencyKey),
        onSuccess: (_result, variables) => {
            queryClient.invalidateQueries({ queryKey: admissionsKeys.admission(variables.id) });
            queryClient.invalidateQueries({ queryKey: admissionsKeys.beds() });
        },
    });
};

export const useDischargeAdmission = () => {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: ({ id, data }: { id: number; data?: DischargeInput }, idempotencyKey) =>
            admissionsApi.dischargeAdmission(id, data, idempotencyKey),
        onSuccess: (_result, variables) => {
            queryClient.invalidateQueries({ queryKey: admissionsKeys.admission(variables.id) });
            queryClient.invalidateQueries({ queryKey: admissionsKeys.beds() });
        },
    });
};