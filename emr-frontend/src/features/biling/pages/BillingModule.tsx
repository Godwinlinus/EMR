import { Wallet } from "lucide-react";
import { ModuleCard } from "@/components/share/ModulesCards";
import PageHeader from "@/components/share/PageHeader";
import { getBillingModules } from "../constants/billingModules";

export default function BillingModule() {
    const moduleState = getBillingModules();

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-6 pb-8">
            {/* Page heading */}
            <PageHeader
                icon={Wallet}
                title="Billing & Payments"
                description="Manage patient invoices, payments and billing transactions."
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
    );
}