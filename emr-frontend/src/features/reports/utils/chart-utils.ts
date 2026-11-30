export const toSeries = (rec: Record<string, number> = {}) =>
    Object.entries(rec).map(([name, value]) => ({ name, value }));

export const formatMoney = (n: number) =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);

export const toBreakdown = (rec: Record<string, number> = {}, total: number) => {
    const rows = Object.entries(rec).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
        percent: total > 0 ? Math.round((value / total) * 100) : 0,
    }));

    // by_gender may not add up to total (null/unspecified genders)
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