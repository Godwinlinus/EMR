import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    CreateInput,
    ArchiveInput,
    Response,
} from "../types";

export const allergiesAPI = {

    create: (data: CreateInput, idempotencyKey?: string) => 
        apiClient.post<Response>(
            API_ENDPOINTS.allergies.allergies,
            data,
            {
                idempotencyKey,
            }
        ),

    listByPatient:(patientId: number) => 
        apiClient.get<Response[]>(
            API_ENDPOINTS.allergies.byPatient(patientId)
        ),

    archive:(id: number, data: ArchiveInput, idempotencyKey?: string) => 
        apiClient.patch(
            API_ENDPOINTS.allergies.archive(id),
            data,
            {
                idempotencyKey,
            }
        ),
}