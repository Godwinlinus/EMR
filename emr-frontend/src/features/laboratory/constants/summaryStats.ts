import { CalendarDays, Clock3, CheckCircle2, UsersRound } from "lucide-react";

type labCounts = {
    total?: number;
    sampleCollected?: number;
    completed?: number;
    canceled?: number;
}

export function getLabSummaryStats(
    counts: labCounts,
) {
    return [
        {
            label: "Total orders",
            value: counts.total,
            description: "All laboratory orders",
            icon: CalendarDays,
            iconClass: "bg-primary/10 text-primary",
        },
        {
            label: "Sample Collected",
            value: counts.sampleCollected,
            description: "Orders with samples collected",
            icon: Clock3,
            iconClass:
                "bg-blue-500/10 text-blue-600 dark:text-blue-400",
        },
        {
            label: "Completed",
            value: counts.completed,
            description: "Orders with results available",
            icon: CheckCircle2,
            iconClass:
                "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        },
        {
            label: "Canceled",
            value: counts.canceled,
            description: "Orders that were canceled",
            icon: UsersRound,
            iconClass:
                "bg-amber-500/10 text-amber-600 dark:text-amber-400",   
        },
    ];
}