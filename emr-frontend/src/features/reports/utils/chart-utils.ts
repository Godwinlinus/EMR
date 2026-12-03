export const toSeries = (rec: Record<string, number> = {}) =>
    Object.entries(rec).map(([name, value]) => ({ name, value }));

export const formatMoney = (n: number) =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);

const humanize = (s: string) =>
    s.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export const toBreakdown = (rec: Record<string, number> = {}, total: number) => {
    const rows = Object.entries(rec).map(([key, value]) => ({
        name: humanize(key),
        value,
        percent: total > 0 ? Math.round((value / total) * 100) : 0,
    }));

    const known = rows.reduce((sum, r) => sum + r.value, 0);
    if (total > known) {
        rows.push({
            name: "Not specified",
            value: total - known,
            percent: Math.round(((total - known) / total) * 100),
        });
    }

    return rows.sort((a, b) => b.value - a.value);
};

export const countBy = <T,>(rows: T[], key: (row: T) => string) =>
    toSeries(
        rows.reduce<Record<string, number>>((acc, row) => {
            const k = key(row);
            acc[k] = (acc[k] ?? 0) + 1;
            return acc;
        }, {}),
    ).sort((a, b) => b.value - a.value);