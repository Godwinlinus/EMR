
import { Skeleton } from "@/components/ui/skeleton";

export default function OrderOverviewSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {/* Order information */}
            <div className="space-y-5 xl:col-span-2">
                {/* Order summary */}
                <div className="rounded-xl border p-5 space-y-5">
                    <div className="flex items-center justify-between">
                        <Skeleton className="h-6 w-40" />
                        <Skeleton className="h-6 w-24 rounded-full" />
                    </div>
                </div>

                {/* Patient information */}
                <div className="rounded-xl border p-5 space-y-4">
                    <Skeleton className="h-5 w-36" />

                    <div className="flex items-center gap-3">
                        <Skeleton className="size-11 rounded-full" />

                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-40" />
                            <Skeleton className="h-3 w-28" />
                        </div>
                    </div>
                </div>

                {/* Clinical information */}
                <div className="rounded-xl border p-5 space-y-4">
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="h-16 w-full" />
                </div>
            </div>

            {/* Test details */}
            <div className="space-y-5 xl:col-span-1">
                <div className="rounded-xl border p-5 space-y-5">
                    <Skeleton className="h-5 w-32" />
                </div>
            </div>
        </div>
    );
}
