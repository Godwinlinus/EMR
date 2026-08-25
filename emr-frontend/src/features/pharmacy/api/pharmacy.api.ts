import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    CreateInput,
    Cancel,
    Response,
} from "../types";
import type { ApiPaginated } from "@/types/api";

export const pharmacyApi = {
    // Prescriptions
    create: (data: CreateInput) =>
        apiClient.post<Response>(
            API_ENDPOINTS.pharmacy.prescriptions,
            data
        ),

    get: (id: number) =>
        apiClient.get<Response>(
            API_ENDPOINTS.pharmacy.prescription(id)
        ),

    listByPatient: (
        patientId: number,
        params?: {
            page?: number;
            limit?: number;
        }
    ) =>
        apiClient.get<ApiPaginated<Response[]>>(
            API_ENDPOINTS.pharmacy.byPatient(patientId),
            {
                params,
                includeMeta: true,
            }
        ),

    listByEncounter: (encounterId: number) =>
        apiClient.get<Response[]>(
            API_ENDPOINTS.pharmacy.byEncounter(encounterId)
        ),

    dispense: (id: number) =>
        apiClient.patch<Response>(
            API_ENDPOINTS.pharmacy.dispense(id)
        ),

    cancel: (
        id: number,
        data: Cancel
    ) =>
        apiClient.patch(
            API_ENDPOINTS.pharmacy.cancel(id),
            data
        ),
};