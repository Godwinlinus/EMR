import { Boxes } from "lucide-react";

import { ModuleCard } from "@/components/share/ModulesCards";
import PageHeader from "@/components/share/PageHeader";
import { getInventoryModules } from "../constants/inventoryModules";

export default function InventoryModules() {
    const moduleState = getInventoryModules();

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-6 pb-8">
            <PageHeader
                icon={Boxes}
                title="Inventory"
                description="Manage hospital supplies, monitor stock levels, track stock movements, and maintain accurate inventory records."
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
