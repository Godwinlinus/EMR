import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FlaskConical } from "lucide-react";

import FormDialog from "@/components/share/FormDialog";
import { createResultSchema, type CreateResultInput } from "../schemas/schema"; // name assumed
import { useCreateLabResult } from "../hooks/mutations";

export default function LabResultForm() {
    const [open, setOpen] = useState(false);
    const createResult = useCreateLabResult();

    const  form = useForm<CreateResultInput>({
        resolver: zodResolver(createResultSchema),
        defaultValues: {
            // every field needs a starting value
        },
    });

    const handleOpenChange = (next: boolean) => {
        setOpen(next);
        if (!next) form.reset();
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
        <div>
            <FormDialog
                open={open}
                onOpenChange={handleOpenChange}
                formTitle="New laboratory request"
                formDescription="Create an investigation request for a patient."
                formIcon={<FlaskConical />}
                sectionTitle="Investigation details"
                submitLabel="Submit request"
                onSubmit={form.handleSubmit(onValid)}
                isSubmitting={createResult.isPending}
            >
                <div className="">
                    this is form field 
                </div>
            </FormDialog>
        </div>
    )
}