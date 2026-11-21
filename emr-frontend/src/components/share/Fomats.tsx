export function toLocalISODate(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export function todayISO() {
    return toLocalISODate(new Date());
}

export function formatTime(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Time unavailable";

    return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function formatDate(value: string | null | undefined) {
    if (!value) return "Not recorded";

    // Handle date-only strings without timezone-related date shifts.
    const dateOnly = value.slice(0, 10);
    const date = new Date(`${dateOnly}T12:00:00`);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
}

export function formatLabel(value: string | null | undefined) {
    if (!value) return "Not recorded";

    return value
        .replace(/_/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}