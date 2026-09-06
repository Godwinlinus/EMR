import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    Response,
} from "../types";
import type {
    CreateInput,
    StatusInput,
} from "../schemas/schema";

export const medicalHistoryApi = {
    create: (data: CreateInput, idempotencyKey?: string) =>
        apiClient.post<Response>(
            API_ENDPOINTS.medicalHistory.medicalHistory,
            data,
            {
                idempotencyKey,
            }
        ),

    listByPatient: (patientId: number) =>
        apiClient.get<Response[]>(
            API_ENDPOINTS.medicalHistory.byPatient(patientId)
    ),

    updateStatus: (
        id: number,
        data: StatusInput,
        idempotencyKey?: string
    ) =>
        apiClient.patch(
            API_ENDPOINTS.medicalHistory.updateStatus(id),
            data,
            {
                idempotencyKey,
            }
        ),
};