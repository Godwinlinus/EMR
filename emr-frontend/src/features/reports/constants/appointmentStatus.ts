// Keys must match what the backend actually returns, so verify them against a real response.
export const STATUS_META: Record<string, { label: string; color: string; order: number }> = {
    scheduled:  { label: "Scheduled",  color: "var(--chart-1)", order: 1 },
    checked_in: { label: "Checked in", color: "var(--chart-2)", order: 2 },
    completed:  { label: "Completed",  color: "var(--chart-3)", order: 3 },
    cancelled:  { label: "Cancelled",  color: "var(--chart-4)", order: 4 },
    no_show:    { label: "No show",    color: "var(--chart-5)", order: 5 },
};

const FALLBACK = { color: "var(--muted-foreground)", order: 99 };
const humanize = (s: string) =>
    s.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export const toStatusRows = (rec: Record<string, number> = {}, total: number) =>
    Object.entries(rec)
        .map(([key, value]) => {
            const meta = STATUS_META[key.toLowerCase()];
            return {
                key,
                name: meta?.label ?? humanize(key),
                value,
                percent: total > 0 ? Math.round((value / total) * 100) : 0,
                fill: meta?.color ?? FALLBACK.color,
                order: meta?.order ?? FALLBACK.order,
            };
        })
        .sort((a, b) => a.order - b.order);