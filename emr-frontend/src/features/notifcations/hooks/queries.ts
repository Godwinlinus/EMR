import { useQuery } from "@tanstack/react-query";
import { notificationKeys } from "./mutations";
import { notificationsApi } from "../api/notification.api";
import type { NotificationsQuery } from "../types";

export const useNotifications = (params?: NotificationsQuery) => {
    return useQuery({
        queryKey: notificationKeys.list(params),
        queryFn: () => notificationsApi.list(params),
    })
};

export const useUnreadCount = () => {
    const { data } = useNotifications({
        unread_only: true,
        page: 1,
        limit: 1,
    });

    return data?.meta.total ?? 0;
};