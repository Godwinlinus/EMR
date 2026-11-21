import { ModuleCard } from "@/components/share/ModulesCards";
import PageHeader from "@/components/share/PageHeader";
import { FlaskConical } from "lucide-react";
import { getLabModules } from "../constants/labModules";

export default function LaboratoryModule() {

    const moduleState = getLabModules()

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-6 pb-8">
            {/* Page heading */}
            <PageHeader 
                icon={FlaskConical}
                title="Laboratory modules"
                description="Manage laboratory orders and results"
            />

            {/* module options */}
            <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
                {moduleState.map((stat) => (
                    <ModuleCard
                        key={stat.label}
                        {...stat}
                    />
                ))}
            </div>
        </div>

    )
}