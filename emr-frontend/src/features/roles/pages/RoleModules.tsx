import { ShieldCheck } from "lucide-react";

import { ModuleCard } from "@/components/share/ModulesCards";
import PageHeader from "@/components/share/PageHeader";
import { getRolesModules } from "../constants/rolesModules";

export default function RoleModules() {
    const moduleState = getRolesModules();

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-6 pb-8">
            <PageHeader
                icon={ShieldCheck}
                title="Access Control"
                description="Manage system roles and access levels, ensuring hospital staff have appropriate permissions to perform their assigned responsibilities."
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