import {
    Users,
    CalendarCheck,
    Receipt,
    Wallet,
    Clock3,
} from "lucide-react";

// appying a query state so that a loading state is synchronous across all the cards. loading state in one throws a laoding skeleton in the other cards
type QueryState<T> = { data?: T; isLoading: boolean; isError: boolean };

type PatientCounts = {
    total?: number;
    male?: string;
    female?: string;
};

type RevenueCounts = {
    total_invoiced: number;
    total_collected: number;
    outstanding: number;
    collected_by_method: Record<string, number>;
};

type AppointmentSummary = {
    total: number;
    by_status: Record<string, number>;
};

export function getReportSummaryStats(
    patients?: QueryState<PatientCounts>,
    appointments?: QueryState<AppointmentSummary>,
    revenue?: QueryState<RevenueCounts>,
) {
    return [
        {
            label: "Total Patients",
            value: patients?.data?.total ?? 0,
            loading: patients?.isLoading,
            description: "Total patients registered in the system",
            icon: Users,
            iconClass: "text-blue-600 bg-blue-100",
        },
        {
            label: "Total Appointments",
            value: appointments?.data?.total ?? 0,
            loading: appointments?.isLoading,
            description: "Total appointments recorded",
            icon: CalendarCheck,
            iconClass: "text-violet-600 bg-violet-100",
        },
        {
            label: "Total Invoiced",
            value: revenue?.data?.total_invoiced ?? 0,
            loading: revenue?.isLoading,
            description: "Total amount billed to patients",
            icon: Receipt,
            iconClass: "text-indigo-600 bg-indigo-100",
        },
        {
            label: "Total Collected",
            value: revenue?.data?.total_collected ?? 0,
            loading: revenue?.isLoading,
            description: "Total payments successfully received",
            icon: Wallet,
            iconClass: "text-emerald-600 bg-emerald-100",
        },
        {
            label: "Outstanding Balance",
            value: revenue?.data?.outstanding ?? 0,
            loading: revenue?.isLoading,
            description: "Total unpaid balance from invoices",
            icon: Clock3,
            iconClass: "text-amber-600 bg-amber-100",
        },
    ];
}