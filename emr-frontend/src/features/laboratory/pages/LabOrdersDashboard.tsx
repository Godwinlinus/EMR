import PageHeader from "@/components/share/PageHeader";
import { FlaskConical } from "lucide-react";
import { useLabOrdersCount } from "../hooks/queries";
import { getLabSummaryStats } from "../constants/summaryStats";
import { SummaryCard } from "@/components/share/SummaryCard";
import LabOrdersTable from "../components/LabOrderTable";
import { LAB_PATHS } from "../constants/labPaths";

export default function LaboratoryOrdersDashboard() {
    const counts = useLabOrdersCount();
    const summaryState = getLabSummaryStats(counts);

    return (
        <div className="mx-auto w-full space-y-6 pb-8">
            <PageHeader
                icon={FlaskConical}
                title="Laboratory Order Dashboard"
                description="Manage laboratory orders"
                prevNavAria="back to modules"
                preNavTitle="Back to modules"
                prevNavPath={LAB_PATHS.laboratory}
            />

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {summaryState.map((stat) => (
                    <SummaryCard key={stat.label} {...stat} />
                ))}
            </div>

            <LabOrdersTable />
        </div>
    );
}