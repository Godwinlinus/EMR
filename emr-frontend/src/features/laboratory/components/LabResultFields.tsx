import type { UseFormReturn } from "react-hook-form";
import type { CreateResultInput } from "../schemas/schema";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
    form: UseFormReturn<CreateResultInput>;
}

export default function LabResultFields({ form }: Props) {
    const {
        register,
        formState: { errors },
    } = form;

    return (
        <div className="grid gap-4 sm:grid-cols-2">
            {/* one block per field. */}
            <div className="space-y-1.5">
                <Label htmlFor="result_value">Result value</Label>
                <Input
                    id="result_value"
                    aria-invalid={!!errors.result_value}
                    {...register("result_value")}
                />
                {errors.result_value && (
                    <p className="text-sm text-destructive">{errors.result_value.message}</p>
                )}
            </div>
        </div>
    );
}