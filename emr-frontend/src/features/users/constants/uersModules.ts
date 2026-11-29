import {
    LayoutDashboard,
    Users,
    UserPlus,
} from "lucide-react";

import { USERS_PATHS } from "./userPaths";

export function getUsersModules() {
    return [
        {
            label: "Overview",
            description: "Get a consolidated overview of registered users,",
            icon: LayoutDashboard,
            iconClass: "bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
            path: USERS_PATHS.overview,
        },
        {
            label: "All users",
            description: "View, search, and manage registered system users.",
            icon: Users,
            iconClass: "bg-violet-100 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
            path: USERS_PATHS.allUsers,
        },
        {
            label: "Create user",
            description: "Register new system users, and assign appropriate roles.",
            icon: UserPlus,
            iconClass: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
            path: USERS_PATHS.createUser,
        },
    ];
}