import { Pill } from "lucide-react";

import { ModuleCard } from "@/components/share/ModulesCards";
import PageHeader from "@/components/share/PageHeader";

import { getPharmModules } from "../constants/pharmacyModules";

export default function PharmacyModule() {
    const moduleState = getPharmModules();

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-6 pb-8">
            <PageHeader
                icon={Pill}
                title="Pharmacy"
                description="Manage patient prescriptions, medication orders, and dispensing."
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