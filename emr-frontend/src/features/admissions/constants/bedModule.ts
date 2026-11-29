import { Bed, BedDouble } from "lucide-react";
import { BED_PATHS } from "./bedPaths";

export function getBedModules() {
    return [
        {
            label: "Bed Overview",
            description:
                "Monitor bed availability, occupancy status, and overall ward bed capacity.",
            icon: BedDouble,
            iconClass: "bg-blue-500/10 text-blue-600",
            path: BED_PATHS.overview,
        },
        {
            label: "Create Bed",
            description:
                "Register new hospital beds and assign them to their respective wards.",
            icon: Bed,
            iconClass: "bg-emerald-500/10 text-emerald-600",
            path: BED_PATHS.createBed,
        },
    ];
}