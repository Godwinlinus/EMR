import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";
import type { Response } from "../types";
import type { CreateInput } from "../schemas/schema";
import type { ApiPaginated } from "@/types/api";

export const vitalsApi = {
    create: (data: CreateInput) =>
        apiClient.post<Response>(
            API_ENDPOINTS.vitals.vitals,
            data
        ),

    listByEncounter: (encounterId: number) =>
        apiClient.get<Response[]>(
            API_ENDPOINTS.vitals.byEncounter(encounterId)
        ),

    listByPatient: (
        patientId: number,
        params?: {
            page?: number;
            limit?: number;
        }
    ) =>
        apiClient.get<ApiPaginated<Response[]>>(
            API_ENDPOINTS.vitals.byPatient(patientId),
            {
                params,
                includeMeta: true,
            }
        ),
};