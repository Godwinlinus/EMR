
import { useState } from "react";
import { CalendarDays } from "lucide-react";

import PageHeader from "@/components/share/PageHeader";
import { SummaryCard } from "@/components/share/SummaryCard";
import { DateRangeFilter } from "@/components/share/DateRangeFilter";

import { useAppointmentsSummary } from "../hooks/queries";
import { ChartCard } from "../components/ChartCard";
import { BarSummary } from "../components/BarSummary";
import { BreakdownTable } from "../components/BreakdownTable";
import { toStatusRows } from "../constants/appointmentStatus";
import { defaultLast30Days } from "../utils/date-utils";
import { REPORT_PATHS } from "../constants/reportPaths";
import type { ReportRange } from "../types";
import { getReportSummaryStats } from "../constants/summaryStats";

export default function AppointmentReport() {
    const [range, setRange] = useState<ReportRange>(defaultLast30Days);

    const appointmentQuery = useAppointmentsSummary(range);
    const { data, isLoading, isError } = appointmentQuery;

    const total = data?.total ?? 0;
    const rows = toStatusRows(data?.by_status, total);

    // Generate appointment summary cards
    const summaryStats = getReportSummaryStats(
        undefined,
        appointmentQuery as unknown as Parameters<typeof getReportSummaryStats>[1],
        undefined
    );

    // Select appointment-specific cards
    const visibleStats = summaryStats.filter((stat) =>
        [
            "total-appointments",
            "completed-appointments",
            "missed-appointments",
            "appointment-completion-rate",
        ].includes(stat.id)
    );

    return (
        <div className="w-full space-y-6 pb-8">
            <PageHeader
                icon={CalendarDays}
                title="Appointment Report"
                description="Appointment volume and outcomes for the selected period."
                prevNavAria="back to reports"
                preNavTitle="Back to reports"
                prevNavPath={REPORT_PATHS.reports}
            />

            <div className="flex justify-end">
                <DateRangeFilter
                    value={range}
                    onChange={setRange}
                />
            </div>

            {/* Appointment summary cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {visibleStats.map((stat) => (
                    <SummaryCard
                        key={stat.id}
                        {...stat}
                        value={stat.value as number}
                    />
                ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <ChartCard
                    title="Appointments by status"
                    loading={isLoading}
                    error={isError}
                >
                    <BarSummary data={rows} />
                </ChartCard>

                <ChartCard
                    title="Status breakdown"
                    loading={isLoading}
                    error={isError}
                >
                    <BreakdownTable rows={rows} />
                </ChartCard>
            </div>
        </div>
    );
}
