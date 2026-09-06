import { useQuery } from "@tanstack/react-query";
import { admissionsApi } from "../api/admission.api";
import { admissionsKeys } from "./mutations";
export function useBeds() {
    return useQuery({
        queryKey: admissionsKeys.beds(),
        queryFn: () => admissionsApi.listBeds()
    });
}

export function useAdmission(id: number, options?: { enabled?: boolean }) {
    return useQuery({
        queryKey: admissionsKeys.admission(id),
        queryFn: () => admissionsApi.get(id),
        enabled: options?.enabled ?? Boolean(id),
    })
}

export function useAdmissionByPatient(
    patientId: number,
    params?: { page?: number; limit?: number },
    options?: {enabled?: boolean }
) {
    return useQuery({
        queryKey: admissionsKeys.byPatient(patientId, params),
        queryFn: () => admissionsApi.listByPatient(patientId, params),
        enabled: options?.enabled ?? Boolean(patientId),
    })
}

export function useAdmissionByStatus(status?: string) {
    return useQuery({
        queryKey: admissionsKeys.byStatus(status),
        queryFn: () => admissionsApi.listByStatus(status),
    })
}