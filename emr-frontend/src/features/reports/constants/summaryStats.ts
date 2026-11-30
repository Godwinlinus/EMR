
import {
    Users,
    UserRound,
    UserRoundCheck,
    CalendarCheck,
    Receipt,
    Wallet,
    Clock3,
} from "lucide-react";

// Applying a shared query state so loading is synchronous across all cards.
type QueryState<T> = {
    data?: T;
    isLoading: boolean;
    isError: boolean;
};

type PatientCounts = {
    total?: number;
    male?: number;
    female?: number;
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
            id: "total-patients",
            label: "Total Patients",
            value: patients?.data?.total ?? 0,
            loading: patients?.isLoading,
            description: "Total patients registered in the system",
            icon: Users,
            iconClass: "text-blue-600 bg-blue-100",
        },
        {
            id: "male-patients",
            label: "Male Patients",
            value: patients?.data?.male ?? 0,
            loading: patients?.isLoading,
            description: "Total number of registered male patients",
            icon: UserRound,
            iconClass: "text-sky-600 bg-sky-100",
        },
        {
            id: "female-patients",
            label: "Female Patients",
            value: patients?.data?.female ?? 0,
            loading: patients?.isLoading,
            description: "Total number of registered female patients",
            icon: UserRoundCheck,
            iconClass: "text-pink-600 bg-pink-100",
        },
        {
            id: "total-appointments",
            label: "Total Appointments",
            value: appointments?.data?.total ?? 0,
            loading: appointments?.isLoading,
            description: "Total appointments recorded",
            icon: CalendarCheck,
            iconClass: "text-violet-600 bg-violet-100",
        },
        {
            id: "total-invoiced",
            label: "Total Invoiced",
            value: revenue?.data?.total_invoiced ?? 0,
            loading: revenue?.isLoading,
            description: "Total amount billed to patients",
            icon: Receipt,
            iconClass: "text-indigo-600 bg-indigo-100",
        },
        {
            id: "total-collected",
            label: "Total Collected",
            value: revenue?.data?.total_collected ?? 0,
            loading: revenue?.isLoading,
            description: "Total payments successfully received",
            icon: Wallet,
            iconClass: "text-emerald-600 bg-emerald-100",
        },
        {
            id: "outstanding-balance",
            label: "Outstanding Balance",
            value: revenue?.data?.outstanding ?? 0,
            loading: revenue?.isLoading,
            description: "Total unpaid balance from invoices",
            icon: Clock3,
            iconClass: "text-amber-600 bg-amber-100",
        },
    ];
}
