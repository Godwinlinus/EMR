import { UserRound } from "lucide-react";

export function FormSection({
    icon: Icon,
    title,
    description,
    children,
}: {
    icon: typeof UserRound;
    title: string;
    description: string;
    children: React.ReactNode;
}) {
    return (
        <section className="min-w-0 space-y-4 sm:space-y-5">
            <div className="flex min-w-0 items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/40 text-muted-foreground">
                    <Icon className="size-4" />
                </div>

                <div className="min-w-0 pt-0.5">
                    <h3 className="text-sm font-semibold">{title}</h3>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        {description}
                    </p>
                </div>
            </div>

            <div className="min-w-0 space-y-4 sm:space-y-5 sm:pl-12">{children}</div>
        </section>
    );
}