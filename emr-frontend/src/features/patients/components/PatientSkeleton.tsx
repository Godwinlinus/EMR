import { Skeleton } from "@/components/ui/skeleton";

export default function PatientSkeleton() {
    return (
        <div className="mx-auto max-w-6xl space-y-6 pb-10">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-44 w-full rounded-xl" />
            <div className="grid gap-6 lg:grid-cols-2">
                <Skeleton className="h-64 rounded-xl" />
                <Skeleton className="h-64 rounded-xl" />
                <Skeleton className="h-52 rounded-xl" />
                <Skeleton className="h-52 rounded-xl" />
            </div>
        </div>
    )
}