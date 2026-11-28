import { Badge } from "@/components/ui/badge";

type Props = {
    status: string;
};

const STATUS_STYLES: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-600",
    dispensed: "bg-emerald-500/10 text-emerald-600",
    cancelled: "bg-red-500/10 text-red-600",
};

export default function PrescriptionStatus({ status }: Props) {
    return (
        <Badge
            variant="outline"
            className={STATUS_STYLES[status.toLowerCase()] ?? ""}
        >
            {status.replaceAll("_", " ")}
        </Badge>
    );
}