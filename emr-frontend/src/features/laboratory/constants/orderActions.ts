import {
    Eye,
    Printer,
} from "lucide-react";
import type { OrderStatus } from "../schemas/schema";

type ActionProps = {
    canViewResult: boolean;
    orderId: number;
    status: OrderStatus;
};

export function getLabOrderActions({
    canViewResult,
    orderId,
    status,
}: ActionProps) {
    return [
        {
            label: "Print",
            icon: Printer,
            variant: "outline" as const,
            visible: status === "completed" || status === "cancelled",
            onClick: () => {},
        },
        {
            label: "View Results",
            icon: Eye,
            variant: "outline" as const,
            visible: canViewResult,
            onClick: () => {},
        },
    ];
}