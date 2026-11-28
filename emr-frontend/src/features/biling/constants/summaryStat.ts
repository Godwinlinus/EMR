import {
    FileText,
    CircleAlert,
    Clock3,
    CheckCircle2,
    XCircle,
} from "lucide-react";

type InvoiceCounts = {
    total?: number;
    unpaid?: number;
    partiallyPaid?: number;
    paid?: number;
    canceled?: number;
};

export function getInvoiceSummaryStats(counts: InvoiceCounts) {
    return [
        {
            label: "Total invoices",
            value: counts.total ?? 0,
            description: "All invoices generated",
            icon: FileText,
            iconClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
        },
        {
            label: "Unpaid",
            value: counts.unpaid ?? 0,
            description: "Awaiting payment",
            icon: CircleAlert,
            iconClass: "bg-red-500/10 text-red-600 dark:text-red-400",
        },
        {
            label: "Partially paid",
            value: counts.partiallyPaid ?? 0,
            description: "Outstanding balances",
            icon: Clock3,
            iconClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
        },
        {
            label: "Paid",
            value: counts.paid ?? 0,
            description: "Fully settled invoices",
            icon: CheckCircle2,
            iconClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        },
        {
            label: "Cancelled",
            value: counts.canceled ?? 0,
            description: "Cancelled invoices",
            icon: XCircle,
            iconClass: "bg-gray-500/10 text-gray-600 dark:text-gray-400",
        },
    ];
}