import { useQuery } from "@tanstack/react-query";
import { patientsApi } from "../api/patients.api";
import { patientsKeys } from "./mutations";

export function usePatient(id: number, options?: { enabled?: boolean }) {
    return useQuery({
        queryKey: patientsKeys.detail(id),
        queryFn: () => patientsApi.get(id),
        enabled: options?.enabled ?? Boolean(id),
    });
}

export function usePatientSearch(params?: {
        search?: string;
        page?: number;
        limit?: number;
        include_archived?: boolean;
    }) {
        return useQuery({
            queryKey: patientsKeys.search(params),
            queryFn: () => patientsApi.search(params),
    });
}
