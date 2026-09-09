import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    Response,
} from "../types"
import type {
    UpdateInput,
    CreateInput
} from "../schemas/schema"
import type { ApiPaginated } from "@/types/api";

export const clinicalNotesApi = {
    create: (data: CreateInput, idempotencyKey?: string) =>
        apiClient.post<Response>(
            API_ENDPOINTS.clinicalNotes.clinicalNotes,
            data,
            {
                idempotencyKey,
            }
        ),

    update: (
        id: number,
        data: UpdateInput,
        idempotencyKey?: string
    ) =>
        apiClient.patch<Response>(
            API_ENDPOINTS.clinicalNotes.clinicalNote(id),
            data,
            {
                idempotencyKey,
            }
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
                params
            }
    ),
}