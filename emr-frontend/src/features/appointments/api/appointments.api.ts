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
    create: (data: CreateInput) => {
        apiClient.post<Response>(
            API_ENDPOINTS.appointments.appointments,
            data
        )
    },

    get: (id: number) =>
        apiClient.get<Response>(
            API_ENDPOINTS.appointments.appointment(id)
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
                includeMeta: true,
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
        data: StatusInput
    ) =>
        apiClient.patch(
            API_ENDPOINTS.appointments.updateStatus(id),
            data
    ),

    reschedule: (
        id: number,
        data: RescheduleInput
    ) =>
        apiClient.patch<Response>(
            API_ENDPOINTS.appointments.reschedule(id),
            data
    ),

    cancel: (
        id: number,
        data: CancelInput
    ) =>
        apiClient.patch(
            API_ENDPOINTS.appointments.cancel(id),
            data
    ),
}