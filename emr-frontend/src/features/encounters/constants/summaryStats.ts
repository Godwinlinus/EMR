import {
    Activity,
    Clock3,
    CheckCircle2,
    XCircle,
} from "lucide-react";

type EncounterCounts = {
    total?: number;
    inProgess?: number;
    completed?: number;
    cancelled?: number;
};

export function getEncounterSummaryStats(
    counts: EncounterCounts,
) {
    return [
        {
            label: "Total encounters",
            value: counts.total,
            description: "All recorded encounters",
            icon: Activity,
            iconClass: "bg-primary/10 text-primary",
        },
        {
            label: "In progress",
            value: counts.inProgess,
            description: "Currently ongoing encounters",
            icon: Clock3,
            iconClass:
                "bg-blue-500/10 text-blue-600 dark:text-blue-400",
        },
        {
            label: "Completed",
            value: counts.completed,
            description: "Successfully completed encounters",
            icon: CheckCircle2,
            iconClass:
                "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        },
        {
            label: "Cancelled",
            value: counts.cancelled,
            description: "Encounters cancelled or discontinued",
            icon: XCircle,
            iconClass:
                "bg-rose-500/10 text-rose-600 dark:text-rose-400",
        },
    ];
}