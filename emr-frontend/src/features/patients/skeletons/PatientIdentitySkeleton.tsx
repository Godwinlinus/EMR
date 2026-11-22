import { Skeleton } from "@/components/ui/skeleton";

export default function PatientIdentitySkeleton() {
    return (
        <section
            className="overflow-hidden rounded-xl border bg-card"
            aria-label="Loading patient information"
            aria-busy="true"
        >
            {/* Top accent */}
            <Skeleton className="h-1.5 w-full rounded-none" />

            <div className="p-5 sm:p-7">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    {/* Patient identity */}
                    <div className="flex min-w-0 items-start gap-4">
                        {/* Avatar */}
                        <Skeleton className="size-16 shrink-0 rounded-2xl" />

                        <div className="min-w-0 flex-1 space-y-4">
                            {/* Patient name and status */}
                            <div className="flex flex-wrap items-center gap-2">
                                <Skeleton className="h-7 w-48 rounded-md sm:w-64" />
                                <Skeleton className="h-6 w-20 rounded-full" />
                            </div>

                            {/* Patient metadata */}
                            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                                <Skeleton className="h-4 w-28 rounded" />
                                <Skeleton className="h-4 w-20 rounded" />
                                <Skeleton className="h-4 w-36 rounded" />
                            </div>

                            {/* Record ID */}
                            <Skeleton className="h-3 w-24 rounded" />
                        </div>
                    </div>

                    {/* Header actions */}
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <Skeleton className="h-9 w-24 rounded-md" />
                        <Skeleton className="h-9 w-28 rounded-md" />
                    </div>
                </div>
            </div>
        </section>
    );
}