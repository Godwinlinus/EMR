import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import { clinicalNotesApi } from "../api/clinicalNotes.api";  
import type { CreateInput, UpdateInput } from "../schemas/schema";

export const clinicalNotesKeys = {
    all: ["clinical-notes"] as const,
    
    byEncounter: (encounterId: number) =>
        [...clinicalNotesKeys.all, "by-encounter", encounterId] as const,
    byPatient: (
        patientId: number,
        params?: { page?: number; limit?: number }
    ) => [...clinicalNotesKeys.all, "by-patient", patientId, params] as const,
};

export function useCreateClinicalNote() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: CreateInput) => clinicalNotesApi.create(data),
        onSuccess: (_result, variables) => {

            queryClient.invalidateQueries({
                queryKey: clinicalNotesKeys.byEncounter(variables.encounter_id),
        });

        queryClient.invalidateQueries({
            // matches every params variant for this patient
            queryKey: [...clinicalNotesKeys.all, "by-patient", variables.patient_id],
        });
        },
    });
}

export function useUpdateClinicalNote() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: UpdateInput }) =>
            clinicalNotesApi.update(id, data),

            onSuccess: (result) => {

                // UpdateInput itself carries no IDs, but the API response does —
                // scope invalidation off that instead of the mutation variables.

                queryClient.invalidateQueries({
                    queryKey: clinicalNotesKeys.byEncounter(result.encounter_id),
                });
                queryClient.invalidateQueries({
                    queryKey: [...clinicalNotesKeys.all, "by-patient", result.patient_id],
                });
            },
    });
}