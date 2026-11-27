import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FlaskConical } from "lucide-react";

import FormDialog from "@/components/share/FormDialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { createResultSchema, type AbnormalFlag, type CreateResultInput } from "../schemas/schema";
import { useCreateLabResult } from "../hooks/mutations";
import type { OrderResponse } from "../types";

interface Props {
    order: OrderResponse;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

// adjust to the values in your abnormalFlagSchema
const FLAG_OPTIONS : {value: AbnormalFlag; label: string }[] = [
    { value: "normal", label: "Normal" },
    { value: "abnormal", label: "Abnormal" },
    { value: "critical", label: "Critical" },
];

const emptyToUndefined = (v: string) => (v === "" ? undefined : v);

export default function LabResultForm({ order, open, onOpenChange }: Props) {
    const createResult = useCreateLabResult();

    const form = useForm<CreateResultInput>({
        resolver: zodResolver(createResultSchema),
        defaultValues: {
            lab_order_id: order.id,
            result_value: "",
            unit: "",
            reference_range: "",
            abnormal_flag: undefined,
            notes: "",
        },
    });

    const {
        register,
        formState: { errors },
    } = form;

    const handleOpenChange = (next: boolean) => {
        if (!next) form.reset();
        onOpenChange(next);
    };

    const onValid = async (data: CreateResultInput) => {
        try {
            await createResult.mutateAsync(data);
            handleOpenChange(false);
        } catch {
            // dialog stays open, user keeps their input
        }
    };

    return (
        <FormDialog
            open={open}
            onOpenChange={handleOpenChange}
            triggerLabel={null}
            formTitle="Record Laboratory Results"
            formDescription={`Record results for ${order.test_name}.`}
            formIcon={<FlaskConical />}
            sectionTitle="Result details"
            submitLabel="Save results"
            onSubmit={form.handleSubmit(onValid)}
            isSubmitting={createResult.isPending}
        >
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="result_value">Result value</Label>
                    <Input id="result_value" {...register("result_value")} />
                    {errors.result_value && (
                        <p className="text-xs text-destructive">
                            {errors.result_value.message}
                        </p>
                    )}
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="unit">Unit</Label>
                    <Input
                        id="unit"
                        {...register("unit", { setValueAs: emptyToUndefined })}
                    />
                    {errors.unit && (
                        <p className="text-xs text-destructive">{errors.unit.message}</p>
                    )}
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="reference_range">Reference range</Label>
                    <Input
                        id="reference_range"
                        {...register("reference_range", { setValueAs: emptyToUndefined })}
                    />
                    {errors.reference_range && (
                        <p className="text-xs text-destructive">
                            {errors.reference_range.message}
                        </p>
                    )}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="abnormal_flag">Flag</Label>
                    <select
                        id="abnormal_flag"
                        className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                        {...register("abnormal_flag", { setValueAs: emptyToUndefined })}
                    >
                        <option value="">No flag</option>
                        {FLAG_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                                {o.label}
                            </option>
                        ))}
                    </select>
                    {errors.abnormal_flag && (
                        <p className="text-xs text-destructive">
                            {errors.abnormal_flag.message}
                        </p>
                    )}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                        id="notes"
                        rows={3}
                        {...register("notes", { setValueAs: emptyToUndefined })}
                    />
                    {errors.notes && (
                        <p className="text-xs text-destructive">{errors.notes.message}</p>
                    )}
                </div>
            </div>
        </FormDialog>
    );
}