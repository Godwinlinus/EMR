import {
    useQuery,
} from "@tanstack/react-query";
import { diagnosesApi } from "../api/diagnosis.api";
import { diagnosesKeys } from "./mutations";


export function useDiagnosesByEncounter(
        encounterId: number,
        options?: { enabled?: boolean }
    ) {
        return useQuery({
            queryKey: diagnosesKeys.byEncounter(encounterId),
            queryFn: () => diagnosesApi.listByEncounter(encounterId),
            enabled: options?.enabled ?? Boolean(encounterId),
        });
}

export function useDiagnosesByPatient(
        patientId: number,
        params?: { page?: number; limit?: number },
        options?: { enabled?: boolean }
    ) {
        return useQuery({
            queryKey: diagnosesKeys.byPatient(patientId, params),
            queryFn: () => diagnosesApi.listByPatient(patientId, params),
            enabled: options?.enabled ?? Boolean(patientId),
        });
}