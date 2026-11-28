import { useQueries, useQuery } from "@tanstack/react-query";
import { pharmacyKeys } from "./mutations";
import { pharmacyApi } from "../api/pharmacy.api";
import { SUMMARY_STATUSES } from "../constants/summaryStatus";
import type { PharmParams } from "../types";

export function usePrescription(id: number, options?: { enabled?: boolean }) {
    return useQuery({
        queryKey: pharmacyKeys.detail(id),
        queryFn: () => pharmacyApi.prescription(id),
        enabled: options?.enabled ?? Boolean(id),
    });
}

export function usePrescriptions(
    params?: PharmParams
) {
    return useQuery({
        queryKey: pharmacyKeys.listAll(params),
        queryFn: () => pharmacyApi.allPrescriptions(params),
    });
}

export function usePrescriptionCount() {
    return useQueries({
        queries: [undefined, ...SUMMARY_STATUSES].map((status) => ({
            queryKey: pharmacyKeys.listAll({ status, limit: 1 }),
            queryFn: () => pharmacyApi.allPrescriptions({ status, limit: 1 }),
        })),
        combine: (results) => ({
            total: results[0].data?.meta.total,
            pending: results[1].data?.meta.total,
            dispensed: results[2].data?.meta.total,
            cancelled: results[3].data?.meta.total,
        }),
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