
import { CalendarDays } from "lucide-react";
import { Skeleton } from "../ui/skeleton";

type SummaryCardProps = {
    label: string;
    value?: number;
    loading?: boolean;
    error?: boolean;
    description: string;
    icon: typeof CalendarDays;
    iconClass: string;
};

export function SummaryCard({
    label,
    value,
    loading,
    error,
    description,
    icon: Icon,
    iconClass,
}: SummaryCardProps) {
    return (
        <article
            className="
                group relative min-w-0 overflow-hidden
                rounded-2xl border border-border/70
                bg-card p-4 shadow-sm
                transition-all duration-200 ease-out
                hover:hover:border-border
                hover:shadow-md
                sm:p-5
                lg:p-5
            "
        >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium tracking-wide text-muted-foreground sm:text-sm">
                        {label}
                    </p>

                    {loading ? (
                        <Skeleton className="mt-2 h-7 w-16 sm:h-8" />
                    ) : (
                        <p className="mt-2 text-2xl font-semibold leading-none tracking-tight tabular-nums text-foreground sm:text-3xl">
                            {error || value === undefined ? "—" : value}
                        </p>
                    )}
                </div>

                <div
                    className={`
                        flex size-10 shrink-0 items-center
                        justify-center rounded-xl
                        transition-transform duration-200
                        group-hover:scale-105
                        sm:size-11
                        ${iconClass}
                    `}
                >
                    <Icon
                        aria-hidden="true"
                        className="size-5 sm:size-[22px]"
                        strokeWidth={1.8}
                    />
                </div>
            </div>

            {/* Footer */}
            <div className="mt-5 flex min-w-0 items-center justify-between gap-2">
                <p className="min-w-0 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {description}
                </p>
            </div>
        </article>
    );
}
