import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    CreateBed,
    CreateInput,
    TransferInput,
    DischargeInput,
    BedResponse,
} from "../types";
import type { ApiPaginated } from "@/types/api";

export const admissionsApi = {
    // Beds
    createBed: (data: CreateBed) =>
        apiClient.post<BedResponse>(
            API_ENDPOINTS.admissions.beds,
            data
    ),

    listBeds: () =>
        apiClient.get<BedResponse[]>(
            API_ENDPOINTS.admissions.beds
    ),

    // Admissions
    create: (data: CreateInput) =>
        apiClient.post<Response>(
            API_ENDPOINTS.admissions.admissions,
            data
    ),

    get: (id: number) =>
        apiClient.get<Response>(
            API_ENDPOINTS.admissions.admission(id)
    ),

    listByPatient: (
        patientId: number,
        params?: {
            page?: number;
            limit?: number;
            }
    ) =>
        apiClient.get<ApiPaginated<Response[]>>(
            API_ENDPOINTS.admissions.byPatient(patientId),
            {
                params,
                includeMeta: true
            }
    ),

    listByStatus: () => {
        apiClient.get<Response>(
            API_ENDPOINTS.admissions.admissions
        )
    },

    transfer: (
        id: number,
        data: TransferInput
    ) =>
        apiClient.patch<Response>(
            API_ENDPOINTS.admissions.transfer(id),
            data
    ),

    dischargeAdmission: (
        id: number,
        data?: DischargeInput
    ) =>
        apiClient.patch(
            API_ENDPOINTS.admissions.discharge(id),
        data
    ),
};