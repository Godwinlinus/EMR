import {
    useQuery,
} from "@tanstack/react-query";
import { clinicalNotesApi } from "../api/clinicalNotes.api";  
import { clinicalNotesKeys } from "./mutations";

export function useClinicalNotesByEncounter(
        encounterId: number,
        options?: { enabled?: boolean }
    ) {
        return useQuery({
            queryKey: clinicalNotesKeys.byEncounter(encounterId),
            queryFn: () => clinicalNotesApi.listByEncounter(encounterId),
            enabled: options?.enabled ?? Boolean(encounterId),
        });
}

export function useClinicalNotesByPatient(
        patientId: number,
        params?: { page?: number; limit?: number },
        options?: { enabled?: boolean }
    ) {
        return useQuery({
            queryKey: clinicalNotesKeys.byPatient(patientId, params),
            queryFn: () => clinicalNotesApi.listByPatient(patientId, params),
            enabled: options?.enabled ?? Boolean(patientId),
        });
}