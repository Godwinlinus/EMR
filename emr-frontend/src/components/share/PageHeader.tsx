import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type PageHeaderProps = {
    icon: LucideIcon;
    title: string;
    description: string;
    actions?: ReactNode[];
};

export default function PageHeader({
    icon: Icon,
    title,
    description,
    actions,
}: PageHeaderProps) {
    return (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:p-5 lg:p-6">
            {/* Icon, title and description */}
            <div className="flex items-start gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-sm sm:size-12">
                    <Icon className="size-6" />
                </div>

                <div>
                    <h1 className="text-xl font-bold tracking-tight sm:text-2xl lg:text-3xl">
                        {title}
                    </h1>

                    <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                        {description}
                    </p>
                </div>
            </div>

            {/* Multiple actions */}
            {actions && actions.length > 0 && (
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {actions.map((action, index) => (
                        <div key={index}>
                            {action}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}