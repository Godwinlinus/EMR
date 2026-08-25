import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    CreateInput,
    UpdateInput,
    Response,
} from "../types"
import type { ApiPaginated } from "@/types/api";

export const encountersApi = {
    create: (data: CreateInput) =>
        apiClient.post<Response>(
            API_ENDPOINTS.encounters.encounters,
            data
    ),

    get: (id: number) =>
        apiClient.get<Response>(
            API_ENDPOINTS.encounters.encounter(id)
    ),

    listByPatient: (
        patientId: number,
        params?: {
            page?: number;
            limit?: number;
        }
    ) =>
        apiClient.get<ApiPaginated<Response[]>>(
            API_ENDPOINTS.encounters.byPatient(patientId),
            { 
                params,
                includeMeta: true,
            }
    ),

    update: (
        id: number,
        data: UpdateInput
    ) =>
        apiClient.patch<Response>(
            API_ENDPOINTS.encounters.encounter(id),
            data
    ),
}