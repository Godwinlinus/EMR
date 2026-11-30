import { useState } from "react";
import { Banknote, Percent } from "lucide-react";

import PageHeader from "@/components/share/PageHeader";
import { SummaryCard } from "@/components/share/SummaryCard";
import { DateRangeFilter } from "@/components/share/DateRangeFilter";

import { useRevenueSummary } from "../hooks/queries";
import { ChartCard } from "../components/ChartCard";
import { DonutChart } from "../components/DonutChart";
import { BreakdownTable } from "../components/BreakdownTable";
import { CollectionOverview } from "../components/CollectionOverview";
import { formatMoney, toBreakdown } from "../utils/chart-utils";
import { defaultLast30Days } from "../utils/date-utils";
import { REPORT_PATHS } from "../constants/reportPaths";
import type { ReportRange } from "../types";
import { getReportSummaryStats } from "../constants/summaryStats";

export default function RevenueReport() {
    const [range, setRange] = useState<ReportRange>(defaultLast30Days);

    const revenueQuery = useRevenueSummary(range);
    const { data, isLoading, isError } = revenueQuery;

    const rate =
        data && data.total_invoiced > 0
            ? Math.round((data.total_collected / data.total_invoiced) * 100)
            : undefined;

    const methods = toBreakdown(data?.collected_by_method, data?.total_collected ?? 0);

    const summaryStats = getReportSummaryStats(
        undefined,
        undefined,
        revenueQuery
    );
    
    const visibleStats = summaryStats.filter((stat) =>
        [
            "total-invoiced",
            "total-collected",
            "outstanding-balance",
        ].includes(stat.id)
    );

    return (
        <div className="w-full space-y-6 pb-8">
            <PageHeader
                icon={Banknote}
                title="Revenue Report"
                description="Invoicing, collections and outstanding balances for the selected period."
                prevNavAria="back to reports"
                preNavTitle="Back to reports"
                prevNavPath={REPORT_PATHS.reports}
            />

            <div className="flex justify-end">
                <DateRangeFilter value={range} onChange={setRange} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {visibleStats.map((stat) => (
                    <SummaryCard
                        key={stat.id}
                        {...stat}
                        value={Number(stat.value)}
                    />
                ))}

                {/* Collection rate */}
                <SummaryCard
                    label="Collection Rate"
                    value={rate ?? 0}
                    description="Percentage of invoiced revenue successfully collected"
                    icon={Percent}
                    iconClass="text-teal-600 bg-teal-100"
                />
            </div>


            <div className="grid gap-4 lg:grid-cols-2">
                <ChartCard title="Collection overview" loading={isLoading} error={isError}>
                    {data && <CollectionOverview data={data} />}
                </ChartCard>

                <ChartCard title="Collected by payment method" loading={isLoading} error={isError}>
                    <DonutChart data={methods} format={formatMoney} />
                </ChartCard>

                <div className="lg:col-span-2">
                    <ChartCard title="Payment method breakdown" loading={isLoading} error={isError}>
                        <BreakdownTable rows={methods} format={formatMoney} />
                    </ChartCard>
                </div>
            </div>
        </div>
    );
}