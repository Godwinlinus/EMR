import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    ArchiveInput,
    CreateInput,
    Response,
    UpdateInput,
} from "../types";

import type { ApiPaginated } from "@/types/api";

export const patientsApi = {
    create: (data: CreateInput) =>
        apiClient.post<Response>(
            API_ENDPOINTS.patients.patients,
            data,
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
        apiClient.get<ApiPaginated<Response>>(
            API_ENDPOINTS.patients.patients,
            { 
                params,
                includeMeta: true,
            }
    ),
    
    update: (id: number, data: UpdateInput) =>
        apiClient.put<Response>(
            API_ENDPOINTS.patients.patient(id),
            data,
    ),
    
    archive: (id: number, data: ArchiveInput) =>
        apiClient.patch(
            API_ENDPOINTS.patients.archive(id),
            data,
        ),
};