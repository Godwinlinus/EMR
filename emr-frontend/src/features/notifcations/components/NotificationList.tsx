import { Button } from "@/components/ui/button";
import { useMarkRead, useMarkAllRead } from "../hooks/mutations";
import { useNotifications } from "../hooks/queries"
import { useNavigate } from "react-router-dom"; // assuming React Router
import type { Notification } from "../types";
import {
    CheckCheck
} from "lucide-react";

function getNotificationHref(n: Notification): string | null {
    switch (n.type) {
        case "lab_result_ready":
            return `/lab-results/${n.data.lab_result_id}`; // use your real route
        default:
            return null; // other types: no destination yet
    }
}

export default function NotificationList () {
    const { data: notificationList, isLoading, isError } = useNotifications({
        limit: 5,
    })
    
    const markRead = useMarkRead();

    const navigate = useNavigate();

    const handleClick = (n: Notification) => {
        if (!n.read) markRead.mutate(n.id);

        const href = getNotificationHref(n);
        if (href) navigate(href);
    };
    const markAllRead = useMarkAllRead();

    const notifications = notificationList?.data ?? [];

    if (isLoading) return <p className="p-4 text-sm text-gray-500">Loading…</p>;
    if (isError) return <p className="p-4 text-sm text-red-600">Couldn't load notifications.</p>;
    if (notifications.length === 0) {
        return <p className="p-4 text-sm text-gray-500">No notifications.</p>;
    }

    return (
        <div>
            <div className="flex items-center justify-between px-4 py-2">
                <h3 className="text-sm font-semibold">Notifications</h3>
                <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Mark all as read"
                    onClick={() => markAllRead.mutate()}
                    disabled={markAllRead.isPending}
                >
                    <CheckCheck />
                </Button>
            </div>
                
            <ul className="">
                {notifications.map((n) => (
                    <li key={n.id}>
                        <button
                            type="button"
                            className="w-full px-4 py-3 text-left text-sm hover:bg-gray-50"
                            onClick={() => handleClick(n)}
                        >
                            <p className={n.read ? "text-gray-600" : "font-semibold text-gray-900"}>
                                {n.title}
                            </p>
                            <p className="text-gray-500">{n.message}</p>

                            {n.data.patient_id != null && (
                                <p className="mt-1 text-xs text-gray-500">
                                    Patient ID: {n.data.patient_id}
                                </p>
                            )}

                            <p className="mt-1 text-xs font-light text-gray-700">
                                {new Date(n.created_at).toLocaleString([], {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                })}
                            </p>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    )
}