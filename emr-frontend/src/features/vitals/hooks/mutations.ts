import {
    useMutation,
    useQueryClient
} from "@tanstack/react-query";

import { vitalsApi } from "../api/vitals.api";
import type { CreateInput } from "../schemas/schema";

export const vitalsKeys = {
    all: ["vitals"] as const,
    byEncounter: (encounterId: number) =>
        [...vitalsKeys.all, "encounter", encounterId] as const,
    // split into a stable prefix (patient scope) + a params tail,
    // so invalidating the prefix catches every paginated variant
    byPatientAll: (patientId: number) =>
        [...vitalsKeys.all, "patient", patientId] as const,
    byPatient: (patientId: number, params?: { page?: number; limit?: number }) =>
        [...vitalsKeys.byPatientAll(patientId), params] as const,
};

export function useCreateVitals() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: CreateInput) => vitalsApi.create(data),
        // A new vitals reading belongs to both an encounter and a patient,
        // so both cached views need to be invalidated after create.
        onSuccess: (_result, variables) => {
            queryClient.invalidateQueries({
                queryKey: vitalsKeys.byEncounter(variables.encounter_id),
            });
            queryClient.invalidateQueries({
                // prefix match: catches byPatient(patientId, {page:1}), (patientId, {page:2}), etc.
                queryKey: vitalsKeys.byPatientAll(variables.patient_id),
            });
        },
    });
}