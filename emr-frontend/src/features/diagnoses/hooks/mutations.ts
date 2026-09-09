import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import { diagnosesApi } from "../api/diagnosis.api";
import type { CreateInput } from "../schemas/schema";
import { useMutationWithIdempotency } from "@/hooks/useMutationWithIdempotency";

export const diagnosesKeys = {
    all: ["diagnoses"] as const,
    byEncounter: (encounterId: number) =>
        [...diagnosesKeys.all, "by-encounter", encounterId] as const,
    byPatient: (
        patientId: number,
        params?: { page?: number; limit?: number }
    ) => [...diagnosesKeys.all, "by-patient", patientId, params] as const,
};

export function useCreateDiagnosis() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: (data: CreateInput, idempotencyKey?: string) => diagnosesApi.create(data, idempotencyKey),
        onSuccess: (_result, variables) => {

            // Assumes CreateInput carries encounter_id / patient_id, matching the
            // clinical-notes CreateInput shape. Confirm and adjust field names
            // below if this one differs.

            queryClient.invalidateQueries({
                queryKey: diagnosesKeys.byEncounter(variables.encounter_id),
            });
            queryClient.invalidateQueries({
                queryKey: [...diagnosesKeys.all, "by-patient", variables.patient_id],
            });
        },
  });
}