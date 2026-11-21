import {
    Users,
    UserRoundCheck,
    Archive,
} from "lucide-react";

type PatientsCounts = {
    active?: number;
    archived?: number;
    total?: number;
};


export function getPatientsSummaryStats(
    counts: PatientsCounts,
) {
    return [
        {
            label: "Total patients",
            value: counts.total ?? 0,
            description: "All registered patients",
            icon: Users,
            iconClass: "bg-primary/10 text-primary",
        },
        {
            label: "Active patients",
            value: counts.active ?? 0,
            description: "Currently active patient records",
            icon: UserRoundCheck,
            iconClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        },
        {
            label: "Archived patients",
            value: counts.archived ?? 0,
            description: "Archived patient records",
            icon: Archive,
            iconClass: "bg-muted text-muted-foreground",
        },
    ];
}