import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    Response,
} from "../types";
import type {
    ArchiveInput,
    CreateInput,
    UpdateInput
} from "../schemas/schema"

import type { ApiPaginated } from "@/types/api";

export const patientsApi = {
    create: (data: CreateInput, idempotencyKey?: string) =>
        apiClient.post<Response>(
            API_ENDPOINTS.patients.patients,
            data,
            {
                idempotencyKey
            }
    ),
    
    get: (id: number) =>
        apiClient.get<Response>(
            API_ENDPOINTS.patients.patient(id),
    ),

    search: (params?: {
        search?: string;
        page?: number;
        limit?: number;
        include_archived?: boolean;
    }) =>
        apiClient.get<ApiPaginated<Response[]>>(
            API_ENDPOINTS.patients.patients,
            { 
                params
            }
    ),
    
    update: (id: number, data: UpdateInput, idempotencyKey?: string) =>
        apiClient.put<Response>(
            API_ENDPOINTS.patients.patient(id),
            data,
            {
                idempotencyKey
            }
        ),
    
    archive: (id: number, data: ArchiveInput, idempotencyKey?: string) =>
        apiClient.patch(
            API_ENDPOINTS.patients.archive(id),
            data,
            {
                idempotencyKey
            }
        ),
};