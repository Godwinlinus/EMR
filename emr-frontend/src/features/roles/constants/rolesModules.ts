import { ShieldCheck } from "lucide-react";
import { ROLES_PATHS } from "./rolesPath";

export function getRolesModules() {
    return [
        {
            label: "Manage Roles",
            description:
                "View and manage system roles.",
            icon: ShieldCheck,
            iconClass: "bg-blue-500/10 text-blue-600",
            path: ROLES_PATHS.roles,
        },
    ];
}