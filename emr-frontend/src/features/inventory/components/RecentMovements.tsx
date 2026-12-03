import { formatDistanceToNow } from "date-fns"; // already installed with the calendar
import { ArrowDownToLine, ArrowUpFromLine, SlidersHorizontal } from "lucide-react";

interface Movement {
    id: number | string;
    item_name: string;
    type: "in" | "out" | "adjustment"; // assumed
    quantity: number;
    created_at: string;
    performed_by_name?: string;
}

const META = {
    in: { icon: ArrowDownToLine, label: "Stock in", sign: "+" },
    out: { icon: ArrowUpFromLine, label: "Stock out", sign: "−" },
    adjustment: { icon: SlidersHorizontal, label: "Adjustment", sign: "±" },
} as const;

export function RecentMovements({ movements }: { movements: Movement[] }) {
    if (!movements.length) {
        return (
            <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
                No stock movements yet
            </div>
        );
    }

    return (
        <ul className="divide-y">
            {movements.map((m) => {
                const { icon: Icon, label, sign } = META[m.type] ?? META.adjustment;
                return (
                    <li key={m.id} className="flex items-center gap-3 py-2.5">
                        <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{m.item_name}</p>
                            <p className="text-xs text-muted-foreground">
                                {label}
                                {m.performed_by_name && ` · ${m.performed_by_name}`} ·{" "}
                                {formatDistanceToNow(new Date(m.created_at), { addSuffix: true })}
                            </p>
                        </div>
                        <span className="text-sm font-medium tabular-nums">
                            {sign}{m.quantity}
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}