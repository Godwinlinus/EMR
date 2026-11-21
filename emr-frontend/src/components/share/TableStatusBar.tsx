interface TableStatusBarProps {
    isLoading: boolean;
    count: number;
    entity: string;
    maxRecords?: number;
}

export default function TableStatusBar({
    isLoading,
    count,
    entity,
    maxRecords = 20,
}: TableStatusBarProps) {
    return (
        <div className="flex items-center justify-between border-b px-4 py-3">
            <p className="text-sm text-muted-foreground">
                {isLoading
                    ? `Loading ${entity.toLowerCase()}...`
                    : `${count} ${entity.toLowerCase()}${
                        count === 1 ? "" : ""
                    } displayed`}
            </p>

            <span className="hidden text-xs text-muted-foreground sm:inline">
                Maximum {maxRecords} records per request
            </span>
        </div>
    );
}
