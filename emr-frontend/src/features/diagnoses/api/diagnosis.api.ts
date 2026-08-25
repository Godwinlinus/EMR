import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    CreateInput,
    Response,
} from "../types"
import type { ApiPaginated } from "@/types/api";

export const diagnosesApi = {
    create: (data: CreateInput) =>
        apiClient.post<Response>(
            API_ENDPOINTS.diagnoses.diagnoses,
            data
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
                params,
                includeMeta: true,
            }
        ),
};