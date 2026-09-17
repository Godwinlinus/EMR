import type { AuthUser } from "./authStore";
import type { Permission } from "@/constants/permissions";
import type { Role } from "@/constants/roles";

export interface AccessRequirement {
    permissions?: Permission[];
    roles?: Role[];
    mode?: "any" | "all"; // applies independently to permissions and to roles
}

export function hasAccess(user: AuthUser | null, requirement: AccessRequirement): boolean {
    if(!user) return false;

    const { permissions = [], roles = [], mode = "all" } = requirement;

        // No requirement specified at all — being authenticated is enough.
        if (permissions.length === 0 && roles.length === 0) {
            return true;
        }

        const permissionOk =
            permissions.length === 0 ||
            (mode === "all"
                ? permissions.every((p) => user.permissions.includes(p))
                : permissions.some((p) => user.permissions.includes(p)));   

        const roleOk =
            roles.length === 0 ||
            (mode === "all"
                ? roles.every((r) => user.roles.includes(r))
                : roles.some((r) => user.roles.includes(r)));
                
        // If a route specifies BOTH permissions and roles, both groups must
        // pass — e.g. "must be a NURSE AND have vitals.create" is a stricter,
        // more specific check than either alone. Each group's own ALL/ANY
        // mode still applies within itself.
        return permissionOk && roleOk;
}