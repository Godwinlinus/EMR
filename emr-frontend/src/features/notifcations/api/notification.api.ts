import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";
import type { Notification, NotificationsQuery } from "../types";
import type { ApiPaginated } from "@/types/api";

export const notificationsApi = {
    list: (params?: NotificationsQuery) => 
        apiClient.get<ApiPaginated<Notification[]>>(
            API_ENDPOINTS.notification.notifications,
            {
                params
            }
        ),

    markAllRead: () =>
        apiClient.patch(
            API_ENDPOINTS.notification.markAllRead
        ),

    markRead: (id: number) =>
        apiClient.patch(
            API_ENDPOINTS.notification.markRead(id)
        ),
};