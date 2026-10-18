import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import type { ArchiveInput } from "../schemas/schema";
import { useArchivePatient } from "../hooks/mutations";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
    Archive,
    AlertTriangle,
    UserRound,
    ShieldAlert,
    LoaderCircle,
    CheckCircle2,
    X,
} from "lucide-react";

interface ArchivePatientDialogProps {
    patientId: number;
    patientName: string;
    trigger?: ReactNode;
    onArchived?: () => void;
}

export function ArchivePatientDialog({
    patientId,
    patientName,
    trigger,
    onArchived,
}: ArchivePatientDialogProps) {
    const [open, setOpen] = useState(false);
    const archivePatient = useArchivePatient();

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<ArchiveInput>({
        mode: "onBlur",
    });

    const isPending = archivePatient.isPending;

    const handleOpenChange = (nextOpen: boolean) => {
        // Prevent dismissing the dialog during an archive request.
        if (isPending) return;

        setOpen(nextOpen);

        if (!nextOpen) {
            reset();
        }
    };

    const onSubmit = async (data: ArchiveInput) => {
        try {
            await archivePatient.mutateAsync({
                id: patientId,
                data,
            });

            reset();
            setOpen(false);
            onArchived?.();
        } catch {
            // The mutation error is displayed inside the dialog.
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger>
                {trigger ?? (
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={`Archive ${patientName}`}
                        title="Archive patient"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                        <Archive className="size-4" />
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent className="overflow-hidden p-0 sm:max-w-lg">
                {/* Warning header */}
                <div className="border-b bg-destructive/[0.04] px-6 pb-5 pt-6">
                    <DialogHeader className="space-y-4 text-left">
                        <div className="flex size-12 items-center justify-center rounded-xl border border-destructive/20 bg-destructive/10 text-destructive">
                            <AlertTriangle className="size-6" />
                        </div>

                        <div className="space-y-2">
                            <DialogTitle className="text-xl font-semibold tracking-tight">
                                Archive patient record?
                            </DialogTitle>

                            <DialogDescription className="text-sm leading-6">
                                You are about to archive{" "}
                                <span className="font-semibold text-foreground">
                                    {patientName}
                                </span>
                                . This record will be excluded from default
                                patient search results.
                            </DialogDescription>
                        </div>
                    </DialogHeader>
                </div>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="space-y-5 px-6 py-5">
                        {/* Patient summary */}
                        <div className="flex items-center gap-3 rounded-xl border bg-muted/30 p-3">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-background text-muted-foreground">
                                <UserRound className="size-5" />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">
                                    {patientName}
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    Patient ID: {patientId}
                                </p>
                            </div>

                            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-destructive/20 bg-destructive/5 px-2.5 py-1 text-xs font-medium text-destructive">
                                <Archive className="size-3" />
                                Archive
                            </span>
                        </div>

                        {/* Reason */}
                        <div className="space-y-2">
                            <Label
                                htmlFor="archive-reason"
                                className="text-sm font-medium"
                            >
                                Reason for archiving
                                <span className="ml-1 text-destructive">*</span>
                            </Label>

                            <Textarea
                                id="archive-reason"
                                placeholder="Explain why this patient record needs to be archived..."
                                className="min-h-28 resize-y rounded-lg"
                                aria-invalid={!!errors.reason}
                                aria-describedby={
                                    errors.reason
                                        ? "archive-reason-error"
                                        : "archive-reason-hint"
                                }
                                disabled={isPending}
                                {...register("reason", {
                                    required: "A reason for archiving is required.",
                                    validate: (value) =>
                                        value.trim().length > 0 ||
                                        "Please enter a valid reason.",
                                })}
                            />

                            {errors.reason ? (
                                <p
                                    id="archive-reason-error"
                                    role="alert"
                                    className="text-sm text-destructive"
                                >
                                    {errors.reason.message}
                                </p>
                            ) : (
                                <p
                                    id="archive-reason-hint"
                                    className="text-xs leading-5 text-muted-foreground"
                                >
                                    Record a clear, factual reason for the
                                    audit trail.
                                </p>
                            )}
                        </div>

                        {/* Important note */}
                        <div className="flex items-start gap-3 rounded-lg border p-3">
                            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                            <p className="text-xs leading-5 text-muted-foreground">
                                Archiving should not be treated as deleting
                                clinical records. Follow your hospital's
                                record-retention policy and ensure authorised
                                staff can retrieve archived records when
                                necessary.
                            </p>
                        </div>

                        {/* Mutation error */}
                        {archivePatient.error && (
                            <div
                                role="alert"
                                className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/5 p-3"
                            >
                                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />

                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-destructive">
                                        Unable to archive patient
                                    </p>
                                    <p className="mt-1 break-words text-sm text-muted-foreground">
                                        {archivePatient.error.message}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <DialogFooter className="flex-col-reverse gap-2 border-t bg-muted/20 px-6 py-4 sm:flex-row">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isPending}
                            onClick={() => handleOpenChange(false)}
                            className="gap-2"
                        >
                            <X className="size-4" />
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            variant="destructive"
                            disabled={isPending}
                            className="gap-2"
                        >
                            {isPending ? (
                                <>
                                    <LoaderCircle className="size-4 animate-spin" />
                                    Archiving...
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="size-4" />
                                    Confirm archive
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}