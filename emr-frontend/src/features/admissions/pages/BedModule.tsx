import { BedDouble } from "lucide-react";

import { ModuleCard } from "@/components/share/ModulesCards";
import PageHeader from "@/components/share/PageHeader";
import { getBedModules } from "../constants/bedModule";

export default function BedModules() {
    const moduleState = getBedModules();

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-6 pb-8">
            <PageHeader
                icon={BedDouble}
                title="Bed Management"
                description="Manage hospital beds, monitor availability and occupancy, and organize bed allocation across hospital wards."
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