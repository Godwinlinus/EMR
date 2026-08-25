import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    CreateInput,
    StatusInput,
    Response,
} from "../types";

export const medicalHistoryApi = {
    create: (data: CreateInput) =>
        apiClient.post<Response>(
            API_ENDPOINTS.medicalHistory.medicalHistory,
            data
    ),

    listByPatient: (patientId: number) =>
        apiClient.get<Response[]>(
            API_ENDPOINTS.medicalHistory.byPatient(patientId)
    ),

    updateStatus: (
        id: number,
        data: StatusInput
    ) =>
        apiClient.patch(
            API_ENDPOINTS.medicalHistory.updateStatus(id),
            data
    ),
};