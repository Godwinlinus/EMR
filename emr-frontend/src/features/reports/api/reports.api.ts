import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    PatientsSummary,
    AppointmentsSummary,
    RevenueSummary,
    ReportRange,
} from "../types";

export const reportsApi = {
    patientsSummary: (params: ReportRange) =>
        apiClient.get<PatientsSummary>(
            API_ENDPOINTS.reports.patientsSummary,
            {params : {
                from: params.from,
                to: params.to
            }}
        ),

    appointmentsSummary: (params: ReportRange) =>
        apiClient.get<AppointmentsSummary>(
            API_ENDPOINTS.reports.appointmentsSummary,
            {params : {
                from: params.from,
                to: params.to
            }}
        ),

    revenueSummary: (params: ReportRange) =>
        apiClient.get<RevenueSummary>(
            API_ENDPOINTS.reports.revenueSummary,
            {params : {
                from: params.from,
                to: params.to
            }}
        ),
};