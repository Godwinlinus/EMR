import { 
    Bell
} from "lucide-react";
import { useUnreadCount } from "../hooks/queries";
import { Button } from "@/components/ui/button";
import NotificationList from "./NotificationList";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
export default function NotificationBell () {
    const unReadCount = useUnreadCount();
    
    return (
        <div className="">
            <Popover>
                <PopoverTrigger>
                    <Button type="submit" variant="secondary" aria-label="Notifications" className="relative p-2">
                        <Bell className="w-5 h-5" />

                        {unReadCount > 0 && (
                            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-medium text-white">
                                {unReadCount > 99 ? "99+": unReadCount}
                            </span>
                        )}
                    </Button>
                </PopoverTrigger>

                <PopoverContent align="end" className="w-80 p-0">
                    <NotificationList />
                </PopoverContent>
            </Popover>
        </div>
    )
}