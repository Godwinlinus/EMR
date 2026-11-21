import type { OrderStatus } from "../schemas/schema";

export function getStatusStyles(status: OrderStatus): string {
    const styles: Record<OrderStatus, string> = {
        sample_collected:
            "border-violet-500/20 bg-violet-500/10 text-violet-700 dark:text-violet-400",

        in_progress:
            "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-400",

        completed:
            "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",

        cancelled:
            "border-destructive/20 bg-destructive/10 text-destructive",
    };

    return styles[status];
}