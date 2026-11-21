import type { Priority } from "../schemas/schema";

export function getPriorityStyles(priority: Priority): string {
    const styles: Record<Priority, string> = {
        routine:
            "border-slate-500/20 bg-slate-500/10 text-slate-700 dark:text-slate-400",

        urgent:
            "border-destructive/20 bg-destructive/10 text-destructive",
    };

    return styles[priority];
}