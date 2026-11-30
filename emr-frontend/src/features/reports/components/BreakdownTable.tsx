import { Progress } from "@/components/ui/progress";

interface Row { name: string; value: number; percent: number; fill?: string }

interface Props {
    rows: Row[];
    format?: (n: number) => string;
}

export function BreakdownTable({ rows, format = String }: Props) {
    if (!rows.length) {
        return (
            <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
                No data for this period
            </div>
        );
    }

    return (
        <ul className="space-y-4">
            {rows.map((r) => (

                <li key={r.name} className="space-y-1.5">
                    <div className="flex items-baseline justify-between text-sm">
                        <span className="flex items-center gap-2 font-medium">
                            {r.fill && <span className="h-2.5 w-2.5 rounded-full" style={{ background: r.fill }} />}
                            {r.name}
                        </span>
                        <span className="font-medium">{r.name}</span>
                        <span className="tabular-nums text-muted-foreground">
                            {r.value} · {r.percent}%
                        </span>
                    </div>
                    <Progress value={r.percent} />
                    <span className="tabular-nums text-muted-foreground">
                        {format(r.value)} · {r.percent}%
                    </span>
                </li>
            ))}
        </ul>
    );
}