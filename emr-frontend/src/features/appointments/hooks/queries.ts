import { useQuery } from "@tanstack/react-query";
import { appointmentsKeys } from "./mutations";
import { appointmentsApi } from "../api/appointments.api";

export function useAppointment(id: number, options?: { enabled?: boolean }) {
    return useQuery({
        queryKey: appointmentsKeys.detail(id),
        queryFn: () => appointmentsApi.get(id),
        enabled: options?.enabled ?? Boolean(id),
    });
}

export function useAppointmentsByPatient(
        patientId: number,
        params?: { page?: number; limit?: number },
        options?: { enabled?: boolean }
    ) {
    return useQuery({
        queryKey: appointmentsKeys.byPatient(patientId, params),
        queryFn: () => appointmentsApi.listByPatient(patientId, params),
        enabled: options?.enabled ?? Boolean(patientId),
    });
}

export function useAppointmentsByProvider(
        providerId: number,
        params?: { date?: string },
        options?: { enabled?: boolean }
    ) {
    return useQuery({
        queryKey: appointmentsKeys.byProvider(providerId, params),
        queryFn: () => appointmentsApi.listByProvider(providerId, params),
        enabled: options?.enabled ?? Boolean(providerId),
    });
}