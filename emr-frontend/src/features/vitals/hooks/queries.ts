import {
    useQuery,
    keepPreviousData,
} from "@tanstack/react-query";

import { vitalsApi } from "../api/vitals.api";
import { vitalsKeys } from "./mutations";


// Vitals recorded within a single encounter — not paginated (bounded set per visit)
export function useVitalsByEncounter(encounterId: number) {
    return useQuery({
        queryKey: vitalsKeys.byEncounter(encounterId),
        queryFn: () => vitalsApi.listByEncounter(encounterId),
        enabled: !!encounterId,
    });
}

// Full vitals history for a patient across all encounters — paginated
export function useVitalsByPatient(
    patientId: number,
    params?: { page?: number; limit?: number }
) {
    return useQuery({
        queryKey: vitalsKeys.byPatient(patientId, params),
        queryFn: () => vitalsApi.listByPatient(patientId, params),
        enabled: !!patientId,
        placeholderData: keepPreviousData,
    });
}
