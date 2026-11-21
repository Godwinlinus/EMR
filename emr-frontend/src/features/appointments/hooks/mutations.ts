import { appointmentsApi } from "@/features/appointments/api/appointments.api";
import type { AppointmentStatus, CancelInput, CreateInput, RescheduleInput, StatusInput } from "@/features/appointments/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const appointmentsKeys = {
    all: ["appointments"] as const,
    listAll: (
        params?: {status?: AppointmentStatus; page?: number; limit?: number }
    ) => [...appointmentsKeys.all, "list", params ] as const, 
    detail: (id: number) => [...appointmentsKeys.all, "detail", id] as const,
    byPatient: (
        patientId: number,
        params?: { page?: number; limit?: number }
    ) => [...appointmentsKeys.all, "by-patient", patientId, params] as const,
    byProvider: (providerId: number, params?: { date?: string }) =>
        [...appointmentsKeys.all, "by-provider", providerId, params] as const,
};

export function useCreateAppointment() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: CreateInput) => appointmentsApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: appointmentsKeys.all });
        },
    });
}

export function useUpdateAppointmentStatus() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: StatusInput }) =>
            appointmentsApi.updateStatus(id, data),
        onSuccess: (_result, variables) => {
            queryClient.invalidateQueries({ queryKey: appointmentsKeys.detail(variables.id) });
            // Status is the most common action in a scheduling UI (check-in,
            // start, complete) — provider/patient list views must reflect it
            // immediately, not just the detail view.
            queryClient.invalidateQueries({ queryKey: appointmentsKeys.all });
        },
    });
}

export function useRescheduleAppointment() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: RescheduleInput }) =>
            appointmentsApi.reschedule(id, data),
        onSuccess: (_result, variables) => {
            queryClient.invalidateQueries({ queryKey: appointmentsKeys.detail(variables.id) });
            queryClient.invalidateQueries({ queryKey: appointmentsKeys.all });
        },
    });
}

export function useCancelAppointment() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: CancelInput }) =>
            appointmentsApi.cancel(id, data),
        onSuccess: (_result, variables) => {
            queryClient.invalidateQueries({ queryKey: appointmentsKeys.detail(variables.id) });
            queryClient.invalidateQueries({ queryKey: appointmentsKeys.all });
        },
    });
}