
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogTrigger,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ReactElement, ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

interface ActionCard {
    content: ReactNode;
    icon?: ReactNode;
    to?: string;
    onClick?: () => void;
    disabled?: boolean;
}

interface ActionDialogProps {
    trigger?: ReactElement;
    triggerLabel?: string;

    icon?: ReactNode;
    title: ReactNode;
    id?: ReactNode;
    name?: ReactNode;
    date?: ReactNode;
    description?: ReactNode;

    summaryCards?: ReactNode[];
    children?: ReactNode;
    actionCards?: ActionCard[];
    footer?: ReactNode;

    open?: boolean;
    onOpenChange?: (open: boolean) => void;

    contentClassName?: string;
}

export default function ActionDialog({
    trigger,
    triggerLabel = "Open",
    icon,
    title,
    id,
    name,
    date,
    description,
    summaryCards,
    children,
    actionCards,
    footer,
    open,
    onOpenChange,
    contentClassName,
}: ActionDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogTrigger>
                {trigger ?? (
                    <Button type="button" variant="outline" size="sm">
                        {triggerLabel}
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent
                className={cn(
                    "max-h-[90vh] overflow-y-auto gap-0 p-0 sm:max-w-lg",
                    contentClassName
                )}
            >
                {/* Header */}
                <div className="border-b bg-muted/20 px-5 py-5 sm:px-6">
                    <DialogHeader className="text-left">
                        <div className="flex items-start gap-3">
                            {icon && (
                                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border bg-background text-primary shadow-sm">
                                    {icon}
                                </div>
                            )}

                            <div className="min-w-0 flex-1 space-y-1">
                                <DialogTitle className="text-lg font-semibold tracking-tight">
                                    {title}
                                </DialogTitle>

                                <DialogDescription className="text-sm leading-relaxed">
                                    {description ?? "View record details and available actions."}
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    {/* Record metadata */}
                    {(id != null || name || date) && (
                        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-3 text-xs text-muted-foreground">
                            {id != null && (
                                <span>
                                    <span className="font-medium text-foreground">ID:</span>{" "}
                                    {id}
                                </span>
                            )}

                            {name && <span>{name}</span>}
                            {date && <span>{date}</span>}
                        </div>
                    )}

                    {/* Summary */}
                    {summaryCards && summaryCards.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                            {summaryCards.map((card, index) => (
                                <div
                                    key={index}
                                    className="inline-flex items-center rounded-md border bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-sm"
                                >
                                    {card}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Main content */}
                {children && (
                    <div className="px-5 py-5 sm:px-6">
                        {children}
                    </div>
                )}

                {/* Action cards */}
                {actionCards && actionCards.length > 0 && (
                    <div className="space-y-3 px-5 py-5 sm:px-6">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Available actions
                            </h3>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                                Select an action to continue.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {actionCards.map((card, index) => {
                                const className = cn(
                                    "group flex min-h-[76px] items-center gap-3 rounded-xl border bg-card p-3 text-left transition-all duration-200",
                                    "hover:border-primary/40 hover:bg-primary/[0.03] hover:shadow-sm",
                                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                                    "disabled:cursor-not-allowed disabled:opacity-50",
                                );

                                const content = (
                                    <>
                                        {card.icon && (
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                                                {card.icon}
                                            </div>
                                        )}

                                        <div className="min-w-0 flex-1 text-sm font-medium">
                                            {card.content}
                                        </div>

                                        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                                    </>
                                );

                                if (card.to && !card.disabled) {
                                    return (
                                        <Link
                                            key={index}
                                            to={card.to}
                                            className={className}
                                        >
                                            {content}
                                        </Link>
                                    );
                                }

                                return (
                                    <button
                                        key={index}
                                        type="button"
                                        disabled={card.disabled}
                                        onClick={card.onClick}
                                        className={className}
                                    >
                                        {content}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Footer */}
                {footer && (
                    <div className="flex items-center justify-end gap-2 border-t bg-muted/20 px-5 py-4 sm:px-6">
                        {footer}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
