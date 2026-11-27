import { Button } from "@/components/ui/button";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
    ClipboardList,
    ChevronDown,
    Loader2,
} from "lucide-react";

import { STATUS_OPTIONS } from "../constants/statusLabels";
import type { OrderStatusInput } from "../schemas/schema";
import { useUpdateLabOrderStatus } from "../hooks/mutations";

export type OrderStatus = OrderStatusInput["status"];

interface Props {
    orderId: number;
    currentStatus: OrderStatus;
}

export default function StatusOptions({
    orderId,
    currentStatus,
}: Props) {

    const updateStatus = useUpdateLabOrderStatus();

    const handleChange = (status: OrderStatus) => {
        updateStatus.mutate({
            id: orderId,
            data: { status },
        });
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="outline"
                        className="w-full sm:w-auto"
                        disabled={updateStatus.isPending}
                    />
                }
            >
                {updateStatus.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                ) : (
                    <ClipboardList className="size-4" />
                )}

                Update Status

                <ChevronDown className="size-4 opacity-60" />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
                {STATUS_OPTIONS.map((option) => (
                    <DropdownMenuItem
                        key={option.value}
                        disabled={
                            updateStatus.isPending ||
                            currentStatus === option.value
                        }
                        onClick={() => handleChange(option.value)}
                    >
                        {option.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
