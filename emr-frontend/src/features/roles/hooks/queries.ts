import { useQuery } from "@tanstack/react-query";
import { rolesApi } from "../api/roles.api";

export const rolesKeys = {
    all: ["roles"] as const,
    roles: () => [...rolesKeys.all, "list"] as const,
    permissions: () => [...rolesKeys.all, "permissions"] as const,
};

export function useRoles() {
    return useQuery({
        queryKey: rolesKeys.roles(),
        queryFn: () => rolesApi.listRoles(),

            // Roles change rarely (admin-managed, not per-request data) — cache
            // longer than the default to cut down on refetches. Adjust/remove if
            // your app needs roles to reflect changes immediately.

        staleTime: 5 * 60 * 1000,
    });
}

export function usePermissions() {
    return useQuery({
        queryKey: rolesKeys.permissions(),
        queryFn: () => rolesApi.listPermissions(),
        staleTime: 5 * 60 * 1000,
    });
}