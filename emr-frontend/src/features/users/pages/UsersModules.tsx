import { UsersRound } from "lucide-react";

import { ModuleCard } from "@/components/share/ModulesCards";
import PageHeader from "@/components/share/PageHeader";
import { getUsersModules } from "../constants/uersModules";

export default function UsersModules() {
    const moduleState = getUsersModules();

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-6 pb-8">
            <PageHeader
                icon={UsersRound}
                title="User Management"
                description="Manage hospital system users, register new accounts."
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