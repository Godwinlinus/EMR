import { useState } from "react";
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
import { Archive } from "lucide-react";

interface ArchivePatientDialogProps {
    patientId: number;
    patientName: string;
    trigger?: React.ReactNode;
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
    } = useForm<ArchiveInput>();

    const onSubmit = async (data: ArchiveInput) => {
        try {
            await archivePatient.mutateAsync({ id: patientId, data });
            reset();
            setOpen(false);
            onArchived?.();
        } catch {
            // archivePatient.error surfaced below
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger>
                {trigger ?? (
                    <Button variant="outline" size="icon">
                        <Archive className="h-4 w-4" />
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Archive {patientName}?</DialogTitle>
                    <DialogDescription>
                        This patient will be marked as archived and excluded from
                        default search results. Provide a reason for the record.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="reason">Reason</Label>
                        <Textarea id="reason" {...register("reason")} />
                        {errors.reason && (
                            <p className="text-sm text-destructive">{errors.reason.message}</p>
                        )}
                    </div>

                    {archivePatient.error && (
                        <p className="text-sm text-destructive">{archivePatient.error.message}</p>
                    )}

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="destructive" disabled={archivePatient.isPending}>
                            {archivePatient.isPending ? "Archiving..." : "Archive Patient"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}