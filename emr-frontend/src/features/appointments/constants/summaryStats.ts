import { CalendarDays, CheckCircle2, Clock3, UsersRound } from "lucide-react";

type AppointmentCounts = {
    total?: number;
    scheduled?: number;
    checkedIn?: number;
    completed?: number;
};

export function getAppointmentSummaryStats(
    counts: AppointmentCounts,
) {
    return [
        {
            label: "Total appointments",
            value: counts.total,
            description: "All appointments",
            icon: CalendarDays,
            iconClass: "bg-primary/10 text-primary",
        },
        {
            label: "Scheduled",
            value: counts.scheduled,
            description: "Awaiting the appointment",
            icon: Clock3,
            iconClass:
                "bg-blue-500/10 text-blue-600 dark:text-blue-400",
        },
        {
            label: "Checked in",
            value: counts.checkedIn,
            description: "Patients who have arrived",
            icon: UsersRound,
            iconClass:
                "bg-amber-500/10 text-amber-600 dark:text-amber-400",
        },
        {
            label: "Completed",
            value: counts.completed,
            description: "Visits marked as completed",
            icon: CheckCircle2,
            iconClass:
                "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        },
    ];
}