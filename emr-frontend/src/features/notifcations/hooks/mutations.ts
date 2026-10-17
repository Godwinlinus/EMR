import { useMutationWithIdempotency } from "@/hooks/useMutationWithIdempotency";
import { useQueryClient } from "@tanstack/react-query"
import { notificationsApi } from "../api/notification.api";
import type { NotificationsQuery } from "../types";

export const notificationKeys = {
    all: ["notifications"] as const,
    list: (params?: NotificationsQuery) =>
        [...notificationKeys.all, "list", params] as const,
};

export const useMarkRead = () => {
    const queryClient = useQueryClient();
    
    return useMutationWithIdempotency({
        mutationFn: (id: number ) => 
            notificationsApi.markRead(id),
        onSuccess: () =>
            queryClient.invalidateQueries({ queryKey: notificationKeys.all})
    })
}

export const useMarkAllRead = () => {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: notificationsApi.markAllRead,
        onSuccess: () => 
            queryClient.invalidateQueries({ queryKey: notificationKeys.all})
    })
}