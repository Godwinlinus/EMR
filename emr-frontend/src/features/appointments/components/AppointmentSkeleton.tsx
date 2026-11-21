
import { Skeleton } from "@/components/ui/skeleton";

type AppointmentSkeletonProps = {
    count?: number;
    className?: string;
};

export function AppointmentSkeleton({
    count = 5,
    className = "",
}: AppointmentSkeletonProps) {
    return (
        <div
            className={`space-y-3 p-4 sm:p-5 ${className}`}
            role="status"
            aria-label="Loading appointments"
        >
            {Array.from({ length: count }, (_, index) => (
                <div
                    key={index}
                    className="
                        flex min-w-0 items-center gap-3
                        rounded-xl border border-border/70
                        bg-card p-3
                        sm:gap-4 sm:p-4
                    "
                >
                    <Skeleton className="size-10 shrink-0 rounded-xl sm:size-11" />

                    <div className="min-w-0 flex-1 space-y-2">
                        <Skeleton className="h-4 w-32 max-w-full sm:w-36" />
                        <Skeleton className="h-3 w-40 max-w-full sm:w-52" />
                    </div>

                    <Skeleton className="hidden h-6 w-24 shrink-0 rounded-full md:block" />
                    <Skeleton className="hidden h-8 w-16 shrink-0 rounded-lg sm:block" />
                </div>
            ))}

            <span className="sr-only">Loading appointments, please wait.</span>
        </div>
    );
}