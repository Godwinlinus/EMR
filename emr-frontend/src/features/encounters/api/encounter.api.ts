import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    Response,
} from "../types"
import type {
    CreateInput,
    UpdateInput,
} from "../schemas/schema"
import type { ApiPaginated } from "@/types/api";

export const encountersApi = {
    create: (data: CreateInput, idempotencyKey?: string) =>
        apiClient.post<Response>(
            API_ENDPOINTS.encounters.encounters,
            data,
            {
                idempotencyKey,
            }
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
                params
            }
    ),

    update: (
        id: number,
        data: UpdateInput,
        idempotencyKey?: string
    ) =>
        apiClient.patch<Response>(
            API_ENDPOINTS.encounters.encounter(id),
            data,
            {
                idempotencyKey,
            }
        ),
}