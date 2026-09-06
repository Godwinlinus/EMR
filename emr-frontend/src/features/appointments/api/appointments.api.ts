import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    CreateInput,
    RescheduleInput,
    StatusInput,
    CancelInput,
    Response,
} from "../types";
import type { ApiPaginated } from "@/types/api";

export const appointments = {
    create: (data: CreateInput, idempotencyKey?: string) => 
        apiClient.post<Response>(
            API_ENDPOINTS.appointments.appointments,
            data,
            {
                idempotencyKey,
            }
        ),

    get: (id: number, idempotencyKey?: string) =>
        apiClient.get<Response>(
            API_ENDPOINTS.appointments.appointment(id),
            {
                idempotencyKey,
            }
        ),

    listByPatient: (
        patientId: number,
        params?: {
            page?: number,
            limit?: number,
        }
    ) =>
        apiClient.get<ApiPaginated<Response[]>>(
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
        apiClient.get<Response[]>(
            API_ENDPOINTS.appointments.byProvider(providerId),
            { params }
    ),

    updateStatus: (
        id: number, 
        data: StatusInput,
        idempotencyKey?: string
    ) =>
        apiClient.patch(
            API_ENDPOINTS.appointments.updateStatus(id),
            data,
            {
                idempotencyKey,
            }
        ),

    reschedule: (
        id: number,
        data: RescheduleInput,
        idempotencyKey?: string
    ) =>
        apiClient.patch<Response>(
            API_ENDPOINTS.appointments.reschedule(id),
            data,
            {
                idempotencyKey,
            }
        ),

    cancel: (
        id: number,
        data: CancelInput,
        idempotencyKey?: string
    ) =>
        apiClient.patch(
            API_ENDPOINTS.appointments.cancel(id),
            data,
            {
                idempotencyKey,
            }
        ),
}