import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    CreateInput,
    Cancel,
    PrescriptionStatus,
} from "../schemas/schema";
import type { ApiPaginated } from "@/types/api";
import type { RescriptionResponse } from "../types";

export const pharmacyApi = {
    // Prescriptions
    create: (data: CreateInput, idempotencyKey?: string) =>
        apiClient.post<RescriptionResponse>(
            API_ENDPOINTS.pharmacy.prescriptions,
            data,
            {
                idempotencyKey
            }
        ),

    prescription: (id: number) =>
        apiClient.get<Response>(
            API_ENDPOINTS.pharmacy.prescription(id)
        ),

    allPrescriptions: (
        params?: {
            status?: PrescriptionStatus;
            page?: number;
            limit?: number;
        }
    ) => apiClient.get<ApiPaginated<RescriptionResponse[]>>(
        API_ENDPOINTS.pharmacy.prescriptions,
        { params }
    ),

    listByPatient: (
        patientId: number,
        params?: {
            page?: number;
            limit?: number;
        }
    ) =>
        apiClient.get<ApiPaginated<RescriptionResponse[]>>(
            API_ENDPOINTS.pharmacy.byPatient(patientId),
            {
                params
            }
        ),

    listByEncounter: (encounterId: number) =>
        apiClient.get<RescriptionResponse[]>(
            API_ENDPOINTS.pharmacy.byEncounter(encounterId)
        ),

    dispense: (id: number, idempotencyKey?: string) =>
        apiClient.patch<RescriptionResponse>(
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