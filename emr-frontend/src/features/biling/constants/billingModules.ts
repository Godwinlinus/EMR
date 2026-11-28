import { Receipt, CreditCard } from "lucide-react";
import { BILLING_PATHS } from "./billingPaths";

export function getBillingModules() {
    return [
        {
            label: "Invoice management",
            description: "Create, view and manage patient invoices.",
            icon: Receipt,
            iconClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
            path: BILLING_PATHS.invoices,
        },
        {
            label: "Payment collection",
            description: "Record payments and track patient transactions.",
            icon: CreditCard,
            iconClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
            path: BILLING_PATHS.payments,
        },
    ];
}