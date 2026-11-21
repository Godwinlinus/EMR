import { CircleAlert, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface DataStateHandlerProps {
    isLoading: boolean;
    isError: boolean;
    isFetching?: boolean;
    isEmpty: boolean;

    errorMessage?: string;
    emptyMessage?: string;
    filteredEmptyMessage?: string;
    isFiltering?: boolean;

    onRetry?: () => void;

    skeletonCount?: number;
    skeletonClassName?: string;
}

export default function DataStateHandler({
    isLoading,
    isError,
    isFetching = false,
    isEmpty,
    errorMessage = "Couldn't load records",
    emptyMessage = "No records found.",
    filteredEmptyMessage = "No records match your filters.",
    isFiltering = false,
    onRetry,
    skeletonCount = 6,
    skeletonClassName = "h-14 rounded-lg",
}: DataStateHandlerProps) {

    if (isLoading) {
        return (
            <div className="space-y-2 p-4 sm:p-5">
                {Array.from({ length: skeletonCount }).map((_, i) => (
                    <Skeleton key={i} className={skeletonClassName} />
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
                <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                    <CircleAlert className="size-6" />
                </div>

                <h3 className="font-semibold">{errorMessage}</h3>

                {onRetry && (
                    <Button
                        variant="outline"
                        className="gap-2"
                        disabled={isFetching}
                        onClick={onRetry}
                    >
                        <RefreshCw
                            className={cn(
                                "size-4",
                                isFetching && "animate-spin"
                            )}
                        />
                        Try again
                    </Button>
                )}
            </div>
        );
    }

    if (isEmpty) {
        return (
            <p className="px-5 py-14 text-center text-sm text-muted-foreground">
                {isFiltering ? filteredEmptyMessage : emptyMessage}
            </p>
        );
    }

    return null;
}
