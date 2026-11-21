import { UsersRound, UserRoundPlus } from "lucide-react";
import { PATIENT_PATHS } from "../constants/patientPaths";

export function getPatientModules() {
    return [
        {
            label: "Management",
            description: "Manage patients and patient records",
            icon: UsersRound,
            iconClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
            path: PATIENT_PATHS.dashboard,
        },
        {
            label: "Create",
            description: "Register a new patient",
            icon: UserRoundPlus,
            iconClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
            path: PATIENT_PATHS.create,
        },
    ];
} 