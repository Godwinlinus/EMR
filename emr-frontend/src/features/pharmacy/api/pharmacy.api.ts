import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    CreateInput,
    Cancel,
} from "../schemas/schema";
import type { Response } from "../types"
import type { ApiPaginated } from "@/types/api";

export const pharmacyApi = {
    // Prescriptions
    create: (data: CreateInput, idempotencyKey?: string) =>
        apiClient.post<Response>(
            API_ENDPOINTS.pharmacy.prescriptions,
            data,
            {
                idempotencyKey
            }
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
                params
            }
        ),

    listByEncounter: (encounterId: number) =>
        apiClient.get<Response[]>(
            API_ENDPOINTS.pharmacy.byEncounter(encounterId)
        ),

    dispense: (id: number, idempotencyKey?: string) =>
        apiClient.patch<Response>(
            API_ENDPOINTS.pharmacy.dispense(id),
            {
                idempotencyKey
            }
        ),

    cancel: (
        id: number,
        data: Cancel,
        idempotencyKey?: string
    ) =>
        apiClient.patch(
            API_ENDPOINTS.pharmacy.cancel(id),
            data,
            {
                idempotencyKey
            }
        ),
};