import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    User
} from "../types";
import type {
    CreateInput,
    SetStatusInput
} from "../schemas/schema";
import type { ApiPaginated } from "@/types/api";

export const usersApi = {
    create: (data: CreateInput, idempotencyKey?: string) =>
        apiClient.post<User>(
            API_ENDPOINTS.users.users,
            data,
            {
                idempotencyKey
            }
        ),

    get: (id: number) =>
        apiClient.get<User>(
            API_ENDPOINTS.users.user(id)
        ),
    list: (params?: {
        page?: number;
        limit?: number;
    }) =>
        apiClient.get<ApiPaginated<User[]>>(
            API_ENDPOINTS.users.users,
            {
                params
            }
        ),

    updateStatus: (
        id: number,
        data: SetStatusInput,
        idempotencyKey?: string
    ) =>
        apiClient.patch(
            API_ENDPOINTS.users.updateStatus(id),
            data,
            {
                idempotencyKey
            }
        ),
};