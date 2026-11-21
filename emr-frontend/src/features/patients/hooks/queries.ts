import { useQuery, useQueries, keepPreviousData  } from "@tanstack/react-query";
import { patientsApi } from "../api/patients.api";
import { patientsKeys } from "./mutations";

export function usePatient(id: number, options?: { enabled?: boolean }) {
    return useQuery({
        queryKey: patientsKeys.detail(id),
        queryFn: () => patientsApi.get(id),
        enabled: Boolean(id) && (options?.enabled ?? true),
    });
}

export function usePatientSearch(params?: {
        search?: string;
        page?: number;
        limit?: number;
        include_archived?: boolean;
    },
    options?: { enabled?: boolean }) {
        return useQuery({
            queryKey: patientsKeys.search(params),
            queryFn: () => patientsApi.search(params),
            enabled: options?.enabled ?? true,
            placeholderData: keepPreviousData, 
    });
}

/**
 * Fetches patient details for a set of IDs in parallel, each its own
 * cached query — not one batched request (none exists), but React Query
 * fires them concurrently and dedupes/caches each patient individually,
 * so other screens looking up the same patient reuse this cache.
 * Safe for a bounded list (a page of admissions/appointments), not an
 * unbounded dataset.
 */
export function usePatientsByIds(patientIds: number[]) {
    const uniqueIds = [...new Set(patientIds)];

    const queries = useQueries({
        queries: uniqueIds.map((id) => ({
            queryKey: patientsKeys.detail(id),
            queryFn: () => patientsApi.get(id),
            enabled: !!id,
            staleTime: 5 * 60 * 1000,
        })),
    });

    const lookup = new Map<number, { id: string; name: string }>();
    uniqueIds.forEach((id, i) => {
        const patient = queries[i].data;
        if (patient) {
            const name = [patient.first_name, patient.middle_name, patient.last_name]
                .filter(Boolean)
                .join(" ");
            lookup.set(id, { id: patient.patient_number, name });
        }
    });

    const isLoading = queries.some((q) => q.isLoading);
    return { lookup, isLoading };
}