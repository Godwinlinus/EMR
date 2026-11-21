import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    CreateBed,
    CreateInput,
    TransferInput,
    DischargeInput,
    BedResponse,
    Admission,
    AdmissionStatus,
} from "../types";
import type { ApiPaginated } from "@/types/api";

export const admissionsApi = {
    // Beds
    createBed: (data: CreateBed, idempotencyKey?: string) =>
        apiClient.post<BedResponse>(
            API_ENDPOINTS.admissions.beds,
            data,
            { idempotencyKey },
        ),

    listBeds: () =>
        apiClient.get<BedResponse[]>(API_ENDPOINTS.admissions.beds),

    // Admissions
    create: (data: CreateInput, idempotencyKey?: string) =>
        apiClient.post<Admission>(
            API_ENDPOINTS.admissions.admissions,
            data,
            { idempotencyKey },
        ),

    get: (id: number) =>
        apiClient.get<Admission>(API_ENDPOINTS.admissions.admission(id)),

    listAdmissions: (
        params?: {status?: AdmissionStatus; page?: number; limit?: number; }
    ) =>
        apiClient.get<ApiPaginated<Admission[]>>(
            API_ENDPOINTS.admissions.admissions,
            { params },
        ),

    listByPatient: (
        patientId: number,
        params?: { page?: number; limit?: number },
    ) =>
        apiClient.get<ApiPaginated<Admission[]>>(
            API_ENDPOINTS.admissions.byPatient(patientId),
            { params },
        ),

    listByStatus: (status?: AdmissionStatus) =>
        apiClient.get<Admission[]>(API_ENDPOINTS.admissions.admissions, {
            params: { status },
        }),

    transfer: (id: number, data: TransferInput, idempotencyKey?: string) =>
        apiClient.patch<Admission>(
            API_ENDPOINTS.admissions.transfer(id),
            data,
            { idempotencyKey },
        ),

    dischargeAdmission: (
        id: number,
        data?: DischargeInput,
        idempotencyKey?: string,
    ) =>
        apiClient.patch<Admission>(
            API_ENDPOINTS.admissions.discharge(id),
            data,
            { idempotencyKey },
        ),
};