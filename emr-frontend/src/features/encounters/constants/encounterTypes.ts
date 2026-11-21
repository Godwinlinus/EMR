import { UsersRound, BuildingIcon, Activity } from "lucide-react";

export const ENCOUNTER_TYPES = [
    {
        value: "outpatient",
        label: "Outpatient",
        description: "Clinic or ambulatory visit",
        icon: UsersRound,
    },
    {
        value: "inpatient",
        label: "Inpatient",
        description: "Hospital admission care",
        icon: BuildingIcon,
    },
    {
        value: "emergency",
        label: "Emergency",
        description: "Urgent clinical assessment",
        icon: Activity,
    },
] as const;