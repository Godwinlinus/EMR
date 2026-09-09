import {
    useQuery,
} from "@tanstack/react-query";
import { encountersApi } from "../api/encounter.api";
import { encountersKeys } from "./mutations";


export function useEncounter(id: number, options?: { enabled?: boolean }) {
    return useQuery({
        queryKey: encountersKeys.detail(id),
        queryFn: () => encountersApi.get(id),
        enabled: options?.enabled ?? Boolean(id),
    });
}

export function useEncountersByPatient(
        patientId: number,
        params?: { page?: number; limit?: number },
        options?: { enabled?: boolean }
    ) {
        return useQuery({
            queryKey: encountersKeys.byPatient(patientId, params),
            queryFn: () => encountersApi.listByPatient(patientId, params),
            enabled: options?.enabled ?? Boolean(patientId),
        });
}
