import {
    Pill,
    Clock3,
    PackageCheck,
    Ban,
} from "lucide-react";

type PharmCounts = {
    total?: number;
    pending?: number;
    dispensed?: number;
    canceled?: number;
};

export function getPharmSummaryStats(counts: PharmCounts) {
    return [
        {
            label: "Total prescriptions",
            value: counts.total,
            description: "All prescriptions",
            icon: Pill,
            iconClass: "bg-primary/10 text-primary",
        },
        {
            label: "Pending",
            value: counts.pending,
            description: "Awaiting dispensing",
            icon: Clock3,
            iconClass:
                "bg-blue-500/10 text-blue-600 dark:text-blue-400",
        },
        {
            label: "Dispensed",
            value: counts.dispensed,
            description: "Successfully dispensed",
            icon: PackageCheck,
            iconClass:
                "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        },
        {
            label: "Cancelled",
            value: counts.canceled,
            description: "Cancelled prescriptions",
            icon: Ban,
            iconClass:
                "bg-amber-500/10 text-amber-600 dark:text-amber-400",
        },
    ];
}