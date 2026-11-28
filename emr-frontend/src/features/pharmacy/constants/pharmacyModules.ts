import {
    ClipboardList,
    FilePlus2,
} from "lucide-react";

import { PHARM_PATHS } from "../constants/pharmPaths";

export function getPharmModules() {
    return [
        {
            label: "Manage Prescriptions",
            description: "View, track, dispense and manage patient prescriptions.",
            icon: ClipboardList,
            iconClass: "text-blue-600 bg-blue-50",
            path: PHARM_PATHS.prescriptions,
        },
        {
            label: "Create Prescription",
            description: "Create and issue medication prescriptions for patients.",
            icon: FilePlus2,
            iconClass: "text-emerald-600 bg-emerald-50",
            path: "",
        },
    ];
}