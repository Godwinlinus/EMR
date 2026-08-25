import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    Role,
    Permission,
} from "../types";

export const rolesApi = {
    listRoles: () =>
        apiClient.get<Role[]>(
            API_ENDPOINTS.roles.roles
        ),

    listPermissions: () =>
        apiClient.get<Permission[]>(
            API_ENDPOINTS.roles.permissions
        ),
};