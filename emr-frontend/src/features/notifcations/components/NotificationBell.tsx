import { Bell } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

import { useUnreadCount } from "../hooks/queries";
import NotificationList from "./NotificationList";

export default function NotificationBell() {
    const unreadCount = useUnreadCount();

    const hasUnread = unreadCount > 0;

    return (
        <Popover>
            <PopoverTrigger>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={
                        hasUnread
                            ? `Notifications, ${unreadCount} unread`
                            : "Notifications"
                    }
                    className={[
                        "relative size-10 rounded-xl border border-transparent",
                        "text-slate-600 transition-all duration-200",
                        "hover:border-slate-200 hover:bg-slate-100 hover:text-slate-900",
                        "focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
                        "data-[state=open]:border-emerald-200 data-[state=open]:bg-emerald-50 data-[state=open]:text-emerald-800",
                    ].join(" ")}
                >
                    <Bell
                        size={20}
                        strokeWidth={1.8}
                        className={hasUnread ? "animate-[bell-ring_2s_ease-in-out_infinite]" : ""}
                    />

                    {hasUnread && (
                        <>
                            <span className="absolute -right-2 -top-2 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-white bg-rose-600 px-1 text-[10px] font-bold leading-none text-white shadow-sm">
                                {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                        </>
                    )}

                    <span className="sr-only">
                        Open notification panel
                    </span>
                </Button>
            </PopoverTrigger>

            <PopoverContent
                align="end"
                side="bottom"
                sideOffset={12}
                className={[
                    "w-[calc(100vw-2rem)] max-w-[420px] overflow-hidden rounded-2xl",
                    "border border-slate-200 bg-white p-0 text-slate-900",
                    "shadow-xl shadow-slate-900/10",
                ].join(" ")}
            >
                <NotificationList />
            </PopoverContent>
        </Popover>
    );
}