import { useQuery } from "@tanstack/react-query";
import { pharmacyKeys } from "./mutations";
import { pharmacyApi } from "../api/pharmacy.api";

export function usePrescription(id: number, options?: { enabled?: boolean }) {
    return useQuery({
        queryKey: pharmacyKeys.detail(id),
        queryFn: () => pharmacyApi.get(id),
        enabled: options?.enabled ?? Boolean(id),
    });
}

export function usePrescriptionsByPatient(
        patientId: number,
        params?: { page?: number; limit?: number },
        options?: { enabled?: boolean }
    ) {
        return useQuery({
            queryKey: pharmacyKeys.byPatient(patientId, params),
            queryFn: () => pharmacyApi.listByPatient(patientId, params),
            enabled: options?.enabled ?? Boolean(patientId),
        });
}

export function usePrescriptionsByEncounter(
        encounterId: number,
        options?: { enabled?: boolean }
    ) {
        return useQuery({
            queryKey: pharmacyKeys.byEncounter(encounterId),
            queryFn: () => pharmacyApi.listByEncounter(encounterId),
            enabled: options?.enabled ?? Boolean(encounterId),
        });
}
