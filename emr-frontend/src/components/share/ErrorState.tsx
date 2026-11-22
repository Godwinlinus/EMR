import { AlertCircle, RefreshCw } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

type ErrorStateProps = {
    title?: string;
    description: string;
    icon?: LucideIcon;
    onRetry?: () => void | Promise<unknown>;
    retryLabel?: string;
    variant?: "card" | "inline";
};

export default function ErrorState({
    title = "Something went wrong",
    description,
    icon: Icon = AlertCircle,
    onRetry,
    retryLabel = "Try again",
    variant = "card",
}: ErrorStateProps) {
    if (variant === "inline") {
        return (
            <div
                role="alert"
                className="flex items-start gap-2 text-sm text-destructive"
            >
                <Icon className="mt-0.5 size-4 shrink-0" />
                <p>{description}</p>
            </div>
        );
    }

    return (
        <div
            role="alert"
            className="flex flex-col items-center justify-center gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-6 py-10 text-center"
        >
            <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
                <Icon className="size-6 text-destructive" />
            </div>

            <div className="space-y-1">
                <h3 className="font-semibold text-foreground">
                    {title}
                </h3>

                <p className="max-w-md text-sm text-muted-foreground">
                    {description}
                </p>
            </div>

            {onRetry && (
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void onRetry()}
                >
                    <RefreshCw className="size-4" />
                    {retryLabel}
                </Button>
            )}
        </div>
    );
}