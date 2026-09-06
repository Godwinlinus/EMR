import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import { medicalHistoryApi } from "../api/medicalHistory.api";
import type { CreateInput, StatusInput } from "../schemas/schema";
import { useMutationWithIdempotency } from "@/hooks/useMutationWithIdempotency";

export const medicalHistoryKeys = {
    all: ["medical-history"] as const,
    byPatient: (patientId: number) =>
        [...medicalHistoryKeys.all, "by-patient", patientId] as const,
};

export function useCreateMedicalHistory() {
  const queryClient = useQueryClient();

  return useMutationWithIdempotency({
    mutationFn: (data: CreateInput, idempotencyKey?: string) => medicalHistoryApi.create(data, idempotencyKey),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({
        queryKey: medicalHistoryKeys.byPatient(variables.patient_id),
      });
    },
  });
}

export function useUpdateMedicalHistoryStatus() {
  const queryClient = useQueryClient();

  return useMutationWithIdempotency({
    // NOTE: source `updateStatus` calls apiClient.patch(...) with no generic,
    // so it currently returns untyped data. Add the response type on your
    // end — apiClient.patch<Response>(...) — so `result` below is typed:
    //
    //   updateStatus: (id: number, data: StatusInput) =>
    //     apiClient.patch<Response>(
    //       API_ENDPOINTS.medicalHistory.updateStatus(id),
    //       data
    //     ),
    //
    mutationFn: ({ id, data, idempotencyKey }: { id: number; data: StatusInput; idempotencyKey?: string }) =>
      medicalHistoryApi.updateStatus(id, data, idempotencyKey),
    onSuccess: (result: any) => {
      if (result?.patient_id) {
        queryClient.invalidateQueries({
          queryKey: medicalHistoryKeys.byPatient(result.patient_id),
        });
      } else {
        queryClient.invalidateQueries({ queryKey: medicalHistoryKeys.all });
      }
    },
  });
}