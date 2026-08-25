import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    CreateInput,
    Response,
    SetStatusInput
} from "../types";
import type { ApiPaginated } from "@/types/api";

export const usersApi = {
    create: (data: CreateInput) =>
        apiClient.post<Response>(
            API_ENDPOINTS.users.users,
            data
        ),

    get: (id: number) =>
        apiClient.get<Response>(
            API_ENDPOINTS.users.user(id)
        ),
    list: (params?: {
        page?: number;
        limit?: number;
    }) =>
        apiClient.get<ApiPaginated<Response>>(
            API_ENDPOINTS.users.users,
            {
                params,
                includeMeta: true
            }
        ),

    updateStatus: (
        id: number,
        data: SetStatusInput,
    ) =>
        apiClient.patch(
            API_ENDPOINTS.users.updateStatus(id),
            data
        ),
};