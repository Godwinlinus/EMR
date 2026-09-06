import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    Response,
} from "../types"
import type { CreateInput } from "../schemas/schema";
import type { ApiPaginated } from "@/types/api";

export const diagnosesApi = {
    create: (data: CreateInput, idempotencyKey?: string) =>
        apiClient.post<Response>(
            API_ENDPOINTS.diagnoses.diagnoses,
            data,
            {
                idempotencyKey,
            }
        ),

    listByEncounter: (encounterId: number) =>
        apiClient.get<Response[]>(
            API_ENDPOINTS.diagnoses.byEncounter(encounterId)
        ),

    listByPatient: (
        patientId: number,
        params?: {
            page?: number;
            limit?: number;
        }
    ) =>
        apiClient.get<ApiPaginated<Response[]>>(
            API_ENDPOINTS.diagnoses.byPatient(patientId),
            { 
                params
            }
        ),
};