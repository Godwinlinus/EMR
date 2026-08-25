import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    Response,
    UpdateInput,
    CreateInput,
} from "../types"
import type { ApiPaginated } from "@/types/api";

export const clinicalNotesApi = {
    create: (data: CreateInput) =>
        apiClient.post<Response>(
            API_ENDPOINTS.clinicalNotes.clinicalNotes,
            data
    ),

    update: (
        id: number,
        data: UpdateInput
    ) =>
        apiClient.patch<Response>(
            API_ENDPOINTS.clinicalNotes.clinicalNote(id),
            data
    ),

    listByEncounter: (encounterId: number) =>
        apiClient.get<Response[]>(
            API_ENDPOINTS.clinicalNotes.byEncounter(encounterId)
        ),

    listByPatient: (
        patientId: number,
        params?: {
            page?: number;
            limit?: number;
        }
    ) =>
        apiClient.get<ApiPaginated<Response[]>>(
            API_ENDPOINTS.clinicalNotes.byPatient(patientId),
            { 
                params,
                includeMeta: true,
            }
    ),
}