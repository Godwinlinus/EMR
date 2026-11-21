import { Skeleton } from "@/components/ui/skeleton";

export default function EncounterSkeleton() {
    return (
        <div className="space-y-3 p-4 sm:p-5">
            {Array.from({ length: 5 }).map((_, index) => (
                <div
                    key={index}
                    className="flex items-center gap-4 rounded-xl border p-4"
                >
                    <Skeleton className="size-11 shrink-0 rounded-lg" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-36 max-w-full" />
                        <Skeleton className="h-3 w-52 max-w-full" />
                    </div>
                    <Skeleton className="hidden h-6 w-24 rounded-full sm:block" />
                    <Skeleton className="hidden h-8 w-16 sm:block" />
                </div>
            ))}
        </div>
    );
}