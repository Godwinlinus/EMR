import { Button } from "@base-ui/react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { useState, type ReactElement, type ReactNode, type SubmitEventHandler } from "react";
import { ClipboardList, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { FormSection } from "./FormSection";

interface FormDialogprops {
    // Trigger
    trigger?: ReactElement;
    triggerLabel?: ReactNode;

    // Header
    formIcon?: ReactNode;
    formTitle?: ReactNode;
    formDescription?: ReactNode;

    // Form content
    sectionTitle?: string;
    sectionIcon?: LucideIcon;
    sectionDescription?: string;
    children: ReactNode;
    
    // Dialog state
    open?: boolean;
    onOpenChange?: (open: boolean) => void;

    // Form actions
    onSubmit: SubmitEventHandler<HTMLFormElement>;
    onCancel?: () => void;

    submitLabel?: ReactNode;
    cancelLabel?: ReactNode;
    isSubmitting?: boolean;
    submitDisabled?: boolean;

    // Layout
    showSection?: boolean;
    className?: string;
}
export default function FormDialog({
    trigger,
    triggerLabel = "Open form",

    formIcon,
    formTitle,
    formDescription,

    sectionTitle,
    sectionIcon,
    sectionDescription,
    children,

    open,
    onOpenChange,

    onSubmit,
    onCancel,

    submitLabel = "Save changes",
    cancelLabel = "Cancel",
    isSubmitting = false,
    submitDisabled = false,

    showSection = true,
}: FormDialogprops) {

    // Supports both controlled and uncontrolled usage
    const [internalOpen, setInternalOpen] = useState(false);
    const isOpen = open ?? internalOpen;

    const handleOpenchange = (nextOpen: boolean) => {
        setInternalOpen(nextOpen);
        onOpenChange?.(nextOpen);
    };

    const handleCancel = () => {
        onCancel?.();
        handleOpenchange(false);
    };

    return (
        <Dialog 
            open={isOpen} 
            onOpenChange={handleOpenchange}
        >
            {trigger && (
                <DialogTrigger>
                    {trigger}
                </DialogTrigger>
            )}

            {!trigger && triggerLabel && (
                <DialogTrigger>
                    <Button type="button">
                        {triggerLabel}
                    </Button>
                </DialogTrigger>
            )}

            <DialogContent
                className={cn(
                    "flex max-h-[94dvh] w-[calc(100%-1rem)]",
                    "max-w-2xl flex-col gap-0 overflow-hidden rounded-xl p-0",
                    "sm:max-h-[92dvh] sm:w-[calc(100%-2rem)] sm:rounded-2xl",
                    "lg:max-w-3xl",
                )}
            >
                <form
                    onSubmit={onSubmit}
                    noValidate
                    className="flex min-h-0 flex-1 flex-col overflow-hidden"
                >
                    {/* Header */}
                    <div className="shrink-0 border-b bg-muted/20 px-4 py-4 sm:px-6 sm:py-5">
                        <DialogHeader className="text-left">
                            <div className="flex min-w-0 items-start gap-3">

                                {formIcon && (
                                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        {formIcon}
                                    </div>
                                )}
                                
                                <div className="min-w-0">
                                    <DialogTitle className="text-xl font-bold tracking-tight">
                                        {formTitle}
                                    </DialogTitle>

                                    {formDescription && (
                                        <DialogDescription className="mt-1.5 leading-5">
                                            {formDescription}
                                        </DialogDescription>
                                    )}
                                </div>
                            </div>
                        </DialogHeader>
                    </div>

                {/* scrollable form content */}
                <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 sm:space-y-6 sm:p-6">
                    
                    {showSection ? (
                        <FormSection
                            icon={sectionIcon ?? ClipboardList}
                            title={sectionTitle ?? ""}
                            description={sectionDescription ?? ""}
                        >
                            {children}
                        </FormSection>
                    ) : (
                        children
                    )}

                </div>

                {/* Fixed footer */}

                <div className="flex shrink-0 items-center justify-end gap-3 border-t bg-background px-4 py-4 sm:px-6">
                    <Button
                        type="button"
                        className="border bg-background text-foreground shadow-sm hover:bg-accent"
                        onClick={handleCancel}
                        disabled={isSubmitting}
                    >
                        {cancelLabel}
                    </Button>

                    <Button
                        type="submit"
                        disabled={submitDisabled || isSubmitting}
                    >
                        {isSubmitting ? "Saving..." : submitLabel}
                    </Button>
                </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}