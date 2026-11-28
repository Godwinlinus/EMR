import { Badge } from "@/components/ui/badge";

type Props = {
    status: string;
};

const STATUS_STYLES: Record<string, string> = {
    unpaid:
        "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400",

    partially_paid:
        "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",

    paid:
        "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",

    cancelled:
        "border-gray-500/20 bg-gray-500/10 text-gray-600 dark:text-gray-400",
};

export default function InvoiceStatusStyles({ status }: Props) {
    const normalizedStatus = status.toLowerCase();

    return (
        <Badge
            variant="outline"
            className={`capitalize ${
                STATUS_STYLES[normalizedStatus] ??
                "border-muted bg-muted/50 text-muted-foreground"
            }`}
        >
            {normalizedStatus.replaceAll("_", " ")}
        </Badge>
    );
}