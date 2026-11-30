import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { reportsApi } from "../api/reports.api";
import type { ReportRange } from "../types";

export const reportsKeys = {
  all: ["reports"] as const,
  patientsSummary: (params: ReportRange) =>
    [...reportsKeys.all, "patients-summary", params] as const,
  appointmentsSummary: (params: ReportRange) =>
    [...reportsKeys.all, "appointments-summary", params] as const,
  revenueSummary: (params: ReportRange) =>
    [...reportsKeys.all, "revenue-summary", params] as const,
};

export function usePatientsSummary(
    params: ReportRange,
    options?: { enabled?: boolean }
  ) {
    return useQuery({
      queryKey: reportsKeys.patientsSummary(params),
      queryFn: () => reportsApi.patientsSummary(params),
      enabled: options?.enabled ?? Boolean(params?.from && params?.to),
      placeholderData: keepPreviousData,
    });
}

export function useAppointmentsSummary(
    params: ReportRange,
    options?: { enabled?: boolean }
  ) {
    return useQuery({
      queryKey: reportsKeys.appointmentsSummary(params),
      queryFn: () => reportsApi.appointmentsSummary(params),
      enabled: options?.enabled ?? Boolean(params?.from && params?.to),
      placeholderData: keepPreviousData,
    });
}

export function useRevenueSummary(
    params: ReportRange,
    options?: { enabled?: boolean }
  ) {
    return useQuery({
      queryKey: reportsKeys.revenueSummary(params),
      queryFn: () => reportsApi.revenueSummary(params),
      enabled: options?.enabled ?? Boolean(params?.from && params?.to),
      placeholderData: keepPreviousData,
    });
}