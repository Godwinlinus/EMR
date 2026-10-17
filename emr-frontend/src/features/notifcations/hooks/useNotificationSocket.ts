import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/auth/authStore";
import { tokenStore } from "@/lib/auth/tokenStorage";
import { authManager } from "@/lib/auth/authManager";
import { notificationKeys } from "./mutations";
import { getWebSocketUrl } from "@/lib/api/ws";

export default function useNotificationSocket() {
    const queryClient = useQueryClient();
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

    useEffect(() => {
        if (!isAuthenticated) return;

        let socket: WebSocket | null = null;
        let timer: ReturnType<typeof setTimeout> | undefined;
        let retry = 0;
        let stopped = false;

        const refreshList = () =>
            queryClient.invalidateQueries({ queryKey: notificationKeys.all });

        const connect = async () => {
            // after a drop, the old access token may have expired
            if (retry > 0) {
                const ok = await authManager.refresh();
                if (!ok || stopped) return;
            }

            const token = tokenStore.getAccessToken();
            if (!token) return;

            socket = new WebSocket(
                `${getWebSocketUrl("/ws")}?token=${encodeURIComponent(token)}`
            );

            socket.onopen = () => {
                retry = 0;
                refreshList(); // catch up on anything missed while offline
            };

            socket.onmessage = (e) => {
                try {
                    const frame = JSON.parse(e.data);
                    if (frame.event === "notification") refreshList();
                } catch {
                    // ignore frames that aren't valid JSON
                }
            };

            socket.onclose = () => {
                if (stopped) return;
                const delay = Math.min(1000 * 2 ** retry, 30_000);
                retry += 1;
                timer = setTimeout(connect, delay);
            };
        };

        connect();

        return () => {
            stopped = true;
            clearTimeout(timer);
            socket?.close();
        };
    }, [isAuthenticated, queryClient]);
}