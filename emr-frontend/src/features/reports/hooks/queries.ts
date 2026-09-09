import { useQuery } from "@tanstack/react-query";
import { reportsApi } from "../api/reports.api";
import type { DateRange } from "../types";

export const reportsKeys = {
  all: ["reports"] as const,
  patientsSummary: (params: DateRange) =>
    [...reportsKeys.all, "patients-summary", params] as const,
  appointmentsSummary: (params: DateRange) =>
    [...reportsKeys.all, "appointments-summary", params] as const,
  revenueSummary: (params: DateRange) =>
    [...reportsKeys.all, "revenue-summary", params] as const,
};

export function usePatientsSummary(
    params: DateRange,
    options?: { enabled?: boolean }
  ) {
    return useQuery({
      queryKey: reportsKeys.patientsSummary(params),
      queryFn: () => reportsApi.patientsSummary(params),
      enabled: options?.enabled ?? Boolean(params?.from && params?.to),
    });
}

export function useAppointmentsSummary(
    params: DateRange,
    options?: { enabled?: boolean }
  ) {
    return useQuery({
      queryKey: reportsKeys.appointmentsSummary(params),
      queryFn: () => reportsApi.appointmentsSummary(params),
      enabled: options?.enabled ?? Boolean(params?.from && params?.to),
    });
}

export function useRevenueSummary(
    params: DateRange,
    options?: { enabled?: boolean }
  ) {
    return useQuery({
      queryKey: reportsKeys.revenueSummary(params),
      queryFn: () => reportsApi.revenueSummary(params),
      enabled: options?.enabled ?? Boolean(params?.from && params?.to),
    });
}