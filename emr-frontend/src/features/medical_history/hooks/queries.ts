import { useQuery } from "@tanstack/react-query";
import { medicalHistoryApi } from "../api/medicalHistory.api";
import { medicalHistoryKeys } from "./mutations";

export function useMedicalHistoryByPatient(
  patientId: number,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: medicalHistoryKeys.byPatient(patientId),
    queryFn: () => medicalHistoryApi.listByPatient(patientId),
    enabled: options?.enabled ?? Boolean(patientId),
  });
}