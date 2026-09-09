import { appointments } from "@/features/appointments/api/appointments.api";
import type { CancelInput, CreateInput, RescheduleInput, StatusInput } from "@/features/appointments/types";
import {
    useMutation, 
    useQueryClient
} from "@tanstack/react-query";

//reschedule invalidates both the detail and the whole list (in case it affects a patient/provider list view), while updateStatus only invalidates the detail — adjust if status changes should also refresh list views in your UI.
export const appointmentsKeys = {
    all: ["appointments"] as const,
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
        mutationFn: (data: CreateInput) => appointments.create(data),
        onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: appointmentsKeys.all });
        },
    });
}

export function useUpdateAppointmentStatus() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: StatusInput }) =>
            appointments.updateStatus(id, data),
            onSuccess: (_result, variables) => {
                queryClient.invalidateQueries({
                    queryKey: appointmentsKeys.detail(variables.id),
            });
        },
    });
}

export function useRescheduleAppointment() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: RescheduleInput }) =>
            appointments.reschedule(id, data),
        onSuccess: (_result, variables) => {
            queryClient.invalidateQueries({
                queryKey: appointmentsKeys.detail(variables.id),
            });
            queryClient.invalidateQueries({ queryKey: appointmentsKeys.all });
        },
    });
}

export function useCancelAppointment() {
    const queryClient = useQueryClient();

    return useMutation({
    mutationFn: ({ id, data }: { id: number; data: CancelInput }) =>
            appointments.cancel(id, data),
        onSuccess: (_result, variables) => {
            queryClient.invalidateQueries({
        queryKey: appointmentsKeys.detail(variables.id),
            });
            queryClient.invalidateQueries({ queryKey: appointmentsKeys.all });
        },
    });
}