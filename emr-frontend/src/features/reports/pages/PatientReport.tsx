import { useState } from "react";
import { Users } from "lucide-react";

import PageHeader from "@/components/share/PageHeader";
import { SummaryCard } from "@/components/share/SummaryCard";
import { DateRangeFilter } from "@/components/share/DateRangeFilter";

import { usePatientsSummary } from "../hooks/queries";
import { ChartCard } from "../components/ChartCard";
import { DonutChart } from "../components/DonutChart";
import { BreakdownTable } from "../components/BreakdownTable";
import { toBreakdown } from "../utils/chart-utils";
import { defaultLast30Days } from "../utils/date-utils";
import { REPORT_PATHS } from "../constants/reportPaths";
import type { ReportRange } from "../types";
import { getReportSummaryStats } from "../constants/summaryStats";

export default function PatientReport() {
    const [range, setRange] = useState<ReportRange>(defaultLast30Days);
    const { data, isLoading, isError } = usePatientsSummary(range);

    const rows = toBreakdown(data?.by_gender, data?.total ?? 0);

    const summaryStats = getReportSummaryStats({ data, isLoading, isError });

    const visibleStats = summaryStats.filter((stat) =>
        ["total-patients", "male-patients", "female-patients"].includes(stat.id)
    );

    return (
        <div className="w-full space-y-6 pb-8">
            <PageHeader
                icon={Users}
                title="Patient Report"
                description="Registrations and demographics for the selected period."
                prevNavAria="back to reports"
                preNavTitle="Back to reports"
                prevNavPath={REPORT_PATHS.reports}
            />

            <div className="flex justify-end">
                <DateRangeFilter value={range} onChange={setRange} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {visibleStats.map((stat) => (
                    <SummaryCard
                        key={stat.label}
                        {...stat}
                        value={typeof stat.value === "number" ? stat.value : Number(stat.value) || 0}
                    />
                ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <ChartCard title="Gender distribution" loading={isLoading} error={isError}>
                    <DonutChart data={rows} />
                </ChartCard>
                <ChartCard title="Gender breakdown" loading={isLoading} error={isError}>
                    <BreakdownTable rows={rows} />
                </ChartCard>
            </div>
        </div>
    );
}