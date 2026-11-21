import { useQueries, useQuery } from "@tanstack/react-query";
import { appointmentsKeys } from "./mutations";
import { appointmentsApi } from "../api/appointments.api";
import type { AppointmentStatus } from "../types";
import { SUMMARY_STATUSES } from "../constants/summaryStatuses";

export function useAppointment(id: number, options?: { enabled?: boolean }) {
    return useQuery({
        queryKey: appointmentsKeys.detail(id),
        queryFn: () => appointmentsApi.appointment(id),
        enabled: options?.enabled ?? Boolean(id),
    });
}

export function useAppointments(params? : {
    status?: AppointmentStatus;
    page?: number;
    limit?: number;
}){
    return useQuery({
        queryKey: appointmentsKeys.listAll( params ),
        queryFn: () => appointmentsApi.listAll(params),
    });
}

export function useAppointmentsCounts() {
    return useQueries({
        // index 0 has no status filter, so its meta.total is the grand total
        queries: [undefined, ...SUMMARY_STATUSES].map((status) => ({
            queryKey: appointmentsKeys.listAll({ status, limit: 1 }),
            queryFn: () => appointmentsApi.listAll({ status, limit: 1 }),
        })),
        combine: (results) => ({
            total: results[0].data?.meta.total,
            scheduled: results[1].data?.meta.total,
            checkedIn: results[2].data?.meta.total,
            completed: results[3].data?.meta.total,
            isLoading: results.some((r) => r.isLoading),
        }),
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