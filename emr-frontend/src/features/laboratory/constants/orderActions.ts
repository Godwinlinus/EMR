import {
    Eye,
    Printer,
    XCircle,
} from "lucide-react";

type ActionProps = {
    canViewResult: boolean;
    canRecordResult: boolean;
    canCancel: boolean;
};

export function getLabOrderActions({
    canViewResult,
    canCancel,
}: ActionProps) {
    return [
        {
            label: "Print",
            icon: Printer,
            variant: "outline" as const,
            visible: true,
            onClick: () => {},
        },
        {
            label: "View Results",
            icon: Eye,
            variant: "outline" as const,
            visible: canViewResult,
            onClick: () => {},
        },
        {
            label: "Cancel Order",
            icon: XCircle,
            variant: "destructive" as const,
            visible: canCancel,
            onClick: () => {},
        },
    ];
}