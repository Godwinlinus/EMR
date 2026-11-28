import { PillBottle } from "lucide-react";

import PageHeader from "@/components/share/PageHeader";
import { SummaryCard } from "@/components/share/SummaryCard";

import { PHARM_PATHS } from "../constants/pharmPaths";
import { getPharmSummaryStats } from "../constants/summaryStats";

import { usePrescriptionCount } from "../hooks/queries";

import PrescriptionsTable from "../components/PrescriptionsTable";

export default function PrescriptionDashboard() {
    const counts = usePrescriptionCount();

    const summaryState = getPharmSummaryStats(counts);

    return (
        <div className="mx-auto w-full space-y-6 pb-8">

            {/* Page heading */}
            <PageHeader
                icon={PillBottle}
                title="Prescription Management"
                description="Manage patient prescriptions, monitor dispensing activities, and track medication orders."
                prevNavAria="Back to pharmacy modules"
                preNavTitle="Back to modules"
                prevNavPath={PHARM_PATHS.pharmacy}
            />

            {/* Summary statistics */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {summaryState.map((stat) => (
                    <SummaryCard
                        key={stat.label}
                        {...stat}
                    />
                ))}
            </div>

            {/* Prescriptions table */}
            <PrescriptionsTable />

        </div>
    );
}