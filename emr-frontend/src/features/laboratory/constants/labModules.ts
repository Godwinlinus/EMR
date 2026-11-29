import {
    ClipboardList,
    FileChartColumn,
} from "lucide-react";

import { LAB_PATHS } from "../constants/labPaths";

export function getLabModules() {
    return [
        {
            label: "Orders",
            description: "Manage laboratory requests, track pending investigations, and monitor order statuses.",
            icon: ClipboardList,
            iconClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
            path: LAB_PATHS.orders,
        },
        {
            label: "Results",
            description: "Record, review, and manage laboratory results, including abnormal and critical findings.",
            icon: FileChartColumn,
            iconClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
            path: LAB_PATHS.results,
        },
    ];
}