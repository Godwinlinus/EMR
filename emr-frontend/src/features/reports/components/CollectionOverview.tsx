import { Progress } from "@/components/ui/progress"; // npx shadcn@latest add progress
import { formatMoney } from "../utils/chart-utils";
import type { RevenueSummary } from "../types";

export function CollectionOverview({ data }: { data: RevenueSummary }) {
    const { total_invoiced, total_collected, outstanding } = data;
    const rate = total_invoiced > 0
        ? Math.round((total_collected / total_invoiced) * 100)
        : null;

    if (rate === null) {
        return (
            <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
                No invoices for this period
            </div>
        );
    }

    return (
        <div className="flex h-64 flex-col justify-center gap-6">
            <div>
                <p className="text-4xl font-semibold tabular-nums">{rate}%</p>
                <p className="text-sm text-muted-foreground">of invoiced amount collected</p>
            </div>
            <Progress value={rate} />
            <dl className="grid grid-cols-3 gap-2 text-sm">
                <div><dt className="text-muted-foreground">Invoiced</dt><dd className="font-medium">{formatMoney(total_invoiced)}</dd></div>
                <div><dt className="text-muted-foreground">Collected</dt><dd className="font-medium">{formatMoney(total_collected)}</dd></div>
                <div><dt className="text-muted-foreground">Outstanding</dt><dd className="font-medium">{formatMoney(outstanding)}</dd></div>
            </dl>
        </div>
    );
}