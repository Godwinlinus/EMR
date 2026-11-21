import { ChevronLeft, ChevronRight, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";

type TablePaginationProps = {
    count: number;
    total: number;
    page: number;
    totalPages: number;
    isFetching?: boolean;
    itemLabel?: string;
    contextLabel?: string;
    onPageChange: (page: number) => void;
};

export function FooterPagination({
    count,
    total,
    page,
    totalPages,
    isFetching = false,
    itemLabel = "items",
    contextLabel,
    onPageChange,
}: TablePaginationProps) {
    const canGoPrevious = page > 1;
    const canGoNext = page < totalPages;
    return (
        <div className="flex flex-col gap-3 border-t bg-muted/20 px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <span aria-live="polite">
                {count} of {total} {itemLabel} shown
            </span>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
                {contextLabel && (
                    <span className="hidden items-center gap-1.5 lg:flex">
                        <ClipboardList className="size-3.5" />
                        {contextLabel}
                    </span>
                )}

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-1"
                    disabled={!canGoPrevious  || isFetching}
                    onClick={() => onPageChange(Math.max(1, page - 1))}
                >
                    <ChevronLeft className="size-4" />
                    Prev
                </Button>

                <span className="whitespace-nowrap tabular-nums">
                    Page {page}
                </span>

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-1"
                    disabled={!canGoNext || isFetching}
                    onClick={() => onPageChange(page + 1)}
                >
                    Next
                    <ChevronRight className="size-4" />
                </Button>
            </div>
        </div>
    );
}
