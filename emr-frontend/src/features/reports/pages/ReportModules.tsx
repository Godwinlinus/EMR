import { ChartNoAxesCombined } from "lucide-react";

import { ModuleCard } from "@/components/share/ModulesCards";
import PageHeader from "@/components/share/PageHeader";
import { getReportModules } from "../constants/reportModules";

export default function ReportModules() {
    const moduleState = getReportModules();

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-6 pb-8">
            <PageHeader
                icon={ChartNoAxesCombined}
                title="Reports"
                description="View and analyse patient activity, appointment trends, and hospital revenue."
            />

            <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
                {moduleState.map((stat) => (
                    <ModuleCard
                        key={stat.label}
                        {...stat}
                    />
                ))}
            </div>
        </div>
    );
}