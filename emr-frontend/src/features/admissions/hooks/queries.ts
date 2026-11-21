import { useQuery, useQueries } from "@tanstack/react-query";
import { admissionsApi } from "../api/admission.api";
import { patientsApi } from "@/features/patients/api/patients.api";
import { admissionsKeys } from "./mutations";
import type { AdmissionStatus } from "../types";

export function useBeds() {
    return useQuery({
        queryKey: admissionsKeys.beds(),
        queryFn: () => admissionsApi.listBeds(),
    });
}

export function useAdmission(id: number, options?: { enabled?: boolean }) {
    return useQuery({
        queryKey: admissionsKeys.admission(id),
        queryFn: () => admissionsApi.get(id),
        enabled: options?.enabled ?? Boolean(id),
    });
}

export function useAdmissions(
    params?: { status?: AdmissionStatus; page?: number; limit?: number; },
) {
    return useQuery({
        queryKey: admissionsKeys.listAll(params),
        queryFn: () => admissionsApi.listAdmissions(params),
    });
}

export function useAdmissionByPatient(
    patientId: number,
    params?: { page?: number; limit?: number },
    options?: { enabled?: boolean },
) {
    return useQuery({
        queryKey: admissionsKeys.byPatient(patientId, params),
        queryFn: () => admissionsApi.listByPatient(patientId, params),
        enabled: options?.enabled ?? Boolean(patientId),
    });
}

/**
 * Fetches patient details for a set of IDs in parallel, each as its own
 * cached query — not a single batched request (no such endpoint exists),
 * but React Query fires them concurrently and dedupes/caches each patient
 * individually, so other screens that later look up the same patient
 * reuse this cache instead of refetching.
 *
 * Safe for a bounded list (an admissions page, not "all patients ever") —
 * this is N parallel requests, not one; don't use this for an unbounded
 * dataset.
 *
 * TODO: queryKey below is a placeholder ["patients", "detail", id] — if
 * patients.queries.ts has its own key factory, swap to that so this
 * shares cache with the rest of the app instead of keying independently.
 */
export function usePatientsByIds(patientIds: number[]) {
    const uniqueIds = [...new Set(patientIds)];

    const queries = useQueries({
        queries: uniqueIds.map((id) => ({
            queryKey: ["patients", "detail", id],
            queryFn: () => patientsApi.get(id),
            enabled: !!id,
            staleTime: 5 * 60 * 1000,
        })),
    });

    const lookup = new Map<number, { id: number; name: string }>();
    uniqueIds.forEach((id, i) => {
        const patient = queries[i].data;
        if (patient) {
            const name = [patient.first_name, patient.middle_name, patient.last_name]
                .filter(Boolean)
                .join(" ");
            lookup.set(id, { id: patient.id, name });
        }
    });

    const isLoading = queries.some((q) => q.isLoading);

    return { lookup, isLoading };
}