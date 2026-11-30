import { useState } from "react";
import { ChartNoAxesCombined } from "lucide-react";

import PageHeader from "@/components/share/PageHeader";
import { SummaryCard } from "@/components/share/SummaryCard";
import { DateRangeFilter } from "@/components/share/DateRangeFilter";

import { REPORT_PATHS } from "../constants/reportPaths";
import { getReportSummaryStats } from "../constants/summaryStats";
import { useAppointmentsSummary, usePatientsSummary, useRevenueSummary } from "../hooks/queries";
import { ChartCard } from "../components/ChartCard";
import { DonutChart } from "../components/DonutChart";
import { BarSummary } from "../components/BarSummary";
import { CollectionOverview } from "../components/CollectionOverview";
import { toSeries } from "../utils/chart-utils";
import type { ReportRange } from "../types";
import { defaultLast30Days } from "../utils/date-utils";

export default function ReportOverview() {
    const [range, setRange] = useState<ReportRange>(defaultLast30Days);

    const patients = usePatientsSummary(range);
    const appointments = useAppointmentsSummary(range);
    const revenue = useRevenueSummary(range);

    const summaryStats = getReportSummaryStats(
        patients,
        appointments as unknown as Parameters<typeof getReportSummaryStats>[1],
        revenue
    );

    const visibleStats = summaryStats.filter((stat) =>
        ["total-patients", "total-appointments", "total-invoiced", "total-collected", "outstanding-balance"].includes(stat.id)
    );

    return (
        <div className="w-full space-y-6 pb-8">
            <PageHeader
                icon={ChartNoAxesCombined}
                title="Reports Overview"
                description="Monitor patient activity, appointments, and hospital revenue."
                prevNavAria="back to modules"
                preNavTitle="Back to modules"
                prevNavPath={REPORT_PATHS.reports}
            />

            <div className="flex justify-end">
                <DateRangeFilter value={range} onChange={setRange} />
            </div>

            <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
                {visibleStats.map((stat) => (
                    <SummaryCard key={stat.label} {...stat} value={Number(stat.value)} />
                ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <ChartCard title="Patients by gender" loading={patients.isLoading} error={patients.isError}>
                    <DonutChart data={toSeries(patients.data?.by_gender)} />
                </ChartCard>

                <ChartCard title="Appointments by status" loading={appointments.isLoading} error={appointments.isError}>
                    <BarSummary data={toSeries(appointments.data?.by_status)} />
                </ChartCard>

                <ChartCard title="Revenue collection" loading={revenue.isLoading} error={revenue.isError}>
                    {revenue.data && <CollectionOverview data={revenue.data} />}
                </ChartCard>

                <ChartCard title="Collected by method" loading={revenue.isLoading} error={revenue.isError}>
                    <DonutChart data={toSeries(revenue.data?.collected_by_method)} />
                </ChartCard>
            </div>
        </div>
    );
}