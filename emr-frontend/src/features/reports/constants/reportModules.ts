import {
    LayoutDashboard,
    Users,
    CalendarDays,
    Banknote,
} from "lucide-react";

import { REPORT_PATHS } from "./reportPaths";

export function getReportModules() {
    return [
        {
            label: "Overview",
            description: "Get a consolidated overview of patient activity, appointments, and hospital revenue.",
            icon: LayoutDashboard,
            iconClass: "bg-blue-100 text-blue-600",
            path: REPORT_PATHS.overView,
        },
        {
            label: "Patient reports",
            description: "View patient statistics, registration trends, and patient activity within a selected period.",
            icon: Users,
            iconClass: "bg-violet-100 text-violet-600",
            path: REPORT_PATHS.patients,
        },
        {
            label: "Appointment reports",
            description: "Track appointment statistics, booking trends, and appointment completion rates.",
            icon: CalendarDays,
            iconClass: "bg-amber-100 text-amber-600",
            path: REPORT_PATHS.appointments,
        },
        {
            label: "Revenue reports",
            description: "Monitor hospital revenue, payment trends, and financial performance over time.",
            icon: Banknote,
            iconClass: "bg-emerald-100 text-emerald-600",
            path: REPORT_PATHS.revenue,
        },
    ];
}