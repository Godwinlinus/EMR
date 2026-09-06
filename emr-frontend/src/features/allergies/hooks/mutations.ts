import { 
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import type { 
  CreateInput,
  ArchiveInput } from "../types";
import { allergiesAPI } from "../api/allergies.api";
import { useMutationWithIdempotency } from "@/hooks/useMutationWithIdempotency";

export const allergiesKeys = {
    all: ["allergies"] as const,
    byPatient: (patientId: number) =>
        [...allergiesKeys.all, "by-patient", patientId] as const,
};

export function useCreateAllergy () {
  const queryClient = useQueryClient();

  return useMutationWithIdempotency({
    mutationFn: (data: CreateInput, idempotencyKey?: string) => allergiesAPI.create(data, idempotencyKey),
    onSuccess: (_, variables ) => {
      queryClient.invalidateQueries({
        queryKey: allergiesKeys.byPatient(variables.patient_id),
      });
    },
  });
}

export function useArchiveAllergy(patientId: number) {
  const queryClient = useQueryClient();

  return useMutationWithIdempotency({
    mutationFn: ({ id, data }: { id: number; data: ArchiveInput }, idempotencyKey?: string) =>
      allergiesAPI.archive(id, data, idempotencyKey),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: allergiesKeys.byPatient(patientId),
      });
    },
  });
}
