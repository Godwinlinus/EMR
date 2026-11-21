interface DetailItemProps {
    label: string;
    value: string | number | null | undefined;
    icon: React.ElementType;
}

export function DetailItem({ label, value, icon: Icon }: DetailItemProps) {
    return (
        <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted/70 text-muted-foreground">
                <Icon className="size-4" />
            </div>

            <div className="min-w-0 space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                    {label}
                </p>

                <p className="break-words text-sm font-semibold text-foreground">
                    {value ?? "Not available"}
                </p>
            </div>
        </div>
    );
}
