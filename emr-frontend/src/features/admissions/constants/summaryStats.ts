import { Bed, LogOut } from "lucide-react";

type AdmissionsCounts = {
    currentAdmissions?: number;
    discharges?: number;
};

export function getAdmissionSummaryStats(
    counts: AdmissionsCounts,
) {
    return [
        {
            label: "Current admissions",
            value: counts.currentAdmissions,
            description: "Patients currently admitted",
            icon: Bed,
            iconClass:
                "bg-blue-500/10 text-blue-600 dark:text-blue-400",
        },
        {
            label: "Discharges",
            value: counts.discharges,
            description: "Total discharged patients",
            icon: LogOut,
            iconClass:
                "bg-amber-500/10 text-amber-600 dark:text-amber-400",
        },
    ];
}