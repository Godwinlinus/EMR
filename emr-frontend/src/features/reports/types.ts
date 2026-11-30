export interface PatientsSummary {
    total: number;
    by_gender: Record<string, number>;
}

export interface AppointmentsSummary {
    total: number;
    by_status: Record<string, number>;
}

export interface RevenueSummary {
    total_invoiced: number;
    total_collected: number;
    outstanding: number;
    collected_by_method: Record<string, number>;
}

export interface ReportRange {
    from: string;
    to: string;
}