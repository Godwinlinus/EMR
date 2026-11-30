import type { ReportRange } from "../types";


// and can shift the date by a day (relevant in WAT, UTC+1).
export const toApiDate = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
};

// Parse YYYY-MM-DD back into a local Date (new Date("2026-11-30") would parse as UTC)
export const fromApiDate = (s: string) => {
    const [y, m, d] = s.split("-").map(Number);
    return new Date(y, m - 1, d);
};

export const lastNDays = (n: number): ReportRange => {
    const to = new Date();
    const from = new Date();
    from.setDate(to.getDate() - (n - 1));
    return { from: toApiDate(from), to: toApiDate(to) };
};

export const thisMonth = (): ReportRange => {
    const now = new Date();
    return {
        from: toApiDate(new Date(now.getFullYear(), now.getMonth(), 1)),
        to: toApiDate(now),
    };
};

export const defaultLast30Days = () => lastNDays(30);