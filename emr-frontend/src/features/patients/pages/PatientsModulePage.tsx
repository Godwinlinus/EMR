import { ModuleCard } from "@/components/share/ModulesCards";
import PageHeader from "@/components/share/PageHeader";
import { UsersRound } from "lucide-react";
import { getPatientModules } from "../constants/patientModules";

export default function PatientModule() {
    const moduleState = getPatientModules();

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-6 pb-8">
            {/* Page heading */}
            <PageHeader
                icon={UsersRound}
                title="Patient modules"
                description="Manage patient records and register new patients"
            />

            {/* Module options */}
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