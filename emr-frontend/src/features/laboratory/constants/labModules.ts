import { Clock3 } from "lucide-react";
import { LAB_PATHS } from "../constants/labPaths";

export function getLabModules() {
    return [
        {
            label: "Orders",
            description: "Laboratory orders awaiting result entry",
            icon: Clock3,
            iconClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
            path: LAB_PATHS.orders,
        },
    ];
}