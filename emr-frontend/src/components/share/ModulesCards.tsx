import { ArrowUpRight, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

type ModulesCardProps = {
    label: string;
    description: string;
    icon: LucideIcon;
    iconClass: string;
    path: string;
};

export function ModuleCard({
    label,
    description,
    icon: Icon,
    iconClass,
    path,
}: ModulesCardProps) {
    return (
        <Link
            to={path}
            aria-label={`${label}: ${description}`}
            className="
                group relative flex h-full min-h-[156px]
                flex-col justify-between gap-6
                overflow-hidden rounded-2xl
                border border-border/70
                bg-card p-5
                transition-all duration-200 ease-out

                hover:-translate-y-1
                hover:border-primary/30
                hover:shadow-lg hover:shadow-primary/5

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-primary
                focus-visible:ring-offset-2

                active:scale-[0.99]
                sm:p-5
            "
        >
            {/* Top section */}
            <div className="flex items-start justify-between gap-4">

                {/* Icon */}
                <div
                    className={`
                        flex size-11 shrink-0 items-center
                        justify-center rounded-xl
                        transition-transform duration-200
                        group-hover:scale-105
                        ${iconClass}
                    `}
                >
                    <Icon
                        aria-hidden="true"
                        className="size-5"
                        strokeWidth={1.8}
                    />
                </div>

                {/* Navigation indicator */}
                <div className="
                    flex size-8 shrink-0 items-center
                    justify-center rounded-full
                    border border-border/70
                    text-muted-foreground
                    transition-all duration-200

                    group-hover:border-primary/20
                    group-hover:bg-primary/10
                    group-hover:text-primary
                ">
                    <ArrowUpRight
                        aria-hidden="true"
                        className="size-4 transition-transform duration-200
                        group-hover:translate-x-0.5
                        group-hover:-translate-y-0.5"
                    />
                </div>
            </div>

            {/* Bottom section */}
            <div className="space-y-1.5">
                <h3 className="
                    text-sm font-semibold tracking-tight
                    text-foreground
                    transition-colors
                    group-hover:text-primary
                    sm:text-base
                ">
                    {label}
                </h3>

                <p className="
                    max-w-[95%]
                    text-xs leading-relaxed
                    text-muted-foreground
                    sm:text-sm
                ">
                    {description}
                </p>
            </div>
        </Link>
    );
}