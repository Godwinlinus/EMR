import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    CreateInput,
    RescheduleInput,
    StatusInput,
    CancelInput,
    Appointments,
    AppointmentStatus,
} from "../types";
import type { ApiPaginated } from "@/types/api";

export const appointmentsApi = {
    create: (data: CreateInput, idempotencyKey?: string) => 
        apiClient.post<Appointments>(
            API_ENDPOINTS.appointments.appointments,
            data,
            {
                idempotencyKey,
            }
        ),

    appointment: (id: number) =>
        apiClient.get<Appointments>(
            API_ENDPOINTS.appointments.appointment(id),
        ),

    listAll: (params? : {
        status?: AppointmentStatus;
        page?: number;
        limit?: number;
    }) => 
        apiClient.get<ApiPaginated<Appointments[]>>(
            API_ENDPOINTS.appointments.appointments,
            { params }
        ),

    listByPatient: (
        patientId: number,
        params?: {
            page?: number,
            limit?: number,
        }
    ) =>
        apiClient.get<ApiPaginated<Appointments[]>>(
            API_ENDPOINTS.appointments.byPatient(patientId),
            {
                params,
            }
    ),

    listByProvider: (
        providerId: number,
        params?: {
            date?: string
        }
    ) =>
        apiClient.get<Appointments[]>(
            API_ENDPOINTS.appointments.byProvider(providerId),
            { params }
    ),

    updateStatus: (id: number, data: StatusInput, idempotencyKey?: string) =>
        apiClient.patch<Appointments>(
            API_ENDPOINTS.appointments.updateStatus(id),
            data,
            { idempotencyKey },
        ),

    reschedule: (
        id: number,
        data: RescheduleInput,
        idempotencyKey?: string
    ) =>
        apiClient.patch<Appointments>(
            API_ENDPOINTS.appointments.reschedule(id),
            data,
            {
                idempotencyKey,
            }
        ),

    cancel: (id: number, data: CancelInput, idempotencyKey?: string) =>
        apiClient.patch<Appointments>(
            API_ENDPOINTS.appointments.cancel(id),
            data,
            { idempotencyKey },
        ),
}