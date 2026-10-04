import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createAdmissionSchema } from "../schemas/schema";
import type { CreateInput } from "../types";
import { useBeds } from "../hooks/queries";
import { useCreateAdmission } from "../hooks/mutations";
import { useUsers } from "@/features/users/hooks/queries";
import { usePatientSearch } from "@/features/patients/hooks/queries";
import { useAuthStore } from "@/lib/auth/authStore";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Command,
    CommandInput,
    CommandList,
    CommandItem,
    CommandEmpty,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface CreateAdmissionDialogProps {
    trigger?: React.ReactNode;
}

export function CreateAdmissionDialog({ trigger }: CreateAdmissionDialogProps) {

    const [open, setOpen] = useState(false);
    const [patientPopoverOpen, setPatientPopoverOpen] = useState(false);
    const [patientSearch, setPatientSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    useEffect(() => {
        const timeout = setTimeout(() => setDebouncedSearch(patientSearch), 300);
        return () => clearTimeout(timeout);
    }, [patientSearch]);

    const user = useAuthStore((state) => state.user);

    const createAdmission = useCreateAdmission();
    const { data: beds } = useBeds();
    const { data: usersPage } = useUsers({ limit: 100 });
    const { data: patientsPage, isLoading: patientsLoading } = usePatientSearch({
        search: debouncedSearch,
        limit: 10,
    });

    const patients = patientsPage?.data ?? [];
    const availableBeds = beds?.filter((bed) => bed.status === "available") ?? [];
    const doctors = usersPage?.data.filter((u) => u.roles?.includes("DOCTOR")) ?? [];

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        reset,
        formState: { errors },
    } = useForm<CreateInput>({
        resolver: zodResolver(createAdmissionSchema),
    });

    // Default provider_id to the logged-in user if they're a doctor —
    // still fully editable, so a receptionist (not in `doctors`) sees no
    // pre-selection and picks normally.
    useEffect(() => {
        if (user && doctors.some((d) => d.id === user.id)) {
            setValue("provider_id", user.id);
        }
    }, [doctors, user, setValue]);

    const selectedPatientId = watch("patient_id");
    const selectedPatient = patients.find((p) => p.id === selectedPatientId);

    const onSubmit = async (data: CreateInput) => {
        try {
            await createAdmission.mutateAsync(data);
            reset();
            setOpen(false);
        } catch {
            // createAdmission.error surfaced below
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger>
                {trigger ?? (
                    <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        Admit Patient
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Admit Patient</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* Patient search combobox */}
                    <div className="space-y-1.5">
                        <Label>Patient</Label>
                        <Popover open={patientPopoverOpen} onOpenChange={setPatientPopoverOpen}>
                            <PopoverTrigger>
                                <Button
                                    type="button"
                                    variant="outline"
                                    role="combobox"
                                    className="w-full justify-between font-normal"
                                >
                                    {selectedPatient
                                        ? `${selectedPatient.first_name} ${selectedPatient.last_name}`
                                        : "Search patient..."}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                <Command shouldFilter={false}>
                                    <CommandInput
                                        placeholder="Search by name..."
                                        value={patientSearch}
                                        onValueChange={setPatientSearch}
                                    />
                                    <CommandList>
                                        <CommandEmpty>
                                            {patientsLoading ? "Searching..." : "No patients found."}
                                        </CommandEmpty>
                                        {patients?.map((patient) => (
                                            <CommandItem
                                                key={patient.id}
                                                value={String(patient.id)}
                                                onSelect={() => {
                                                    setValue("patient_id", patient.id, { shouldValidate: true });
                                                    setPatientPopoverOpen(false);
                                                }}
                                            >
                                                <Check
                                                    className={cn(
                                                        "mr-2 h-4 w-4",
                                                        selectedPatientId === patient.id ? "opacity-100" : "opacity-0",
                                                    )}
                                                />
                                                {patient.first_name} {patient.last_name} — {patient.patient_number}
                                            </CommandItem>
                                        ))}
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                        {errors.patient_id && (
                            <p className="text-sm text-destructive">Patient is required</p>
                        )}
                    </div>

                    {/* Bed select */}
                    <div className="space-y-1.5">
                        <Label htmlFor="bed_id">Bed</Label>
                        <select
                            id="bed_id"
                            className="h-9 w-full rounded-md border bg-transparent px-3 text-sm"
                            {...register("bed_id", { valueAsNumber: true })}
                        >
                            <option value="">Select a bed...</option>
                            {availableBeds.map((bed) => (
                                <option key={bed.id} value={bed.id}>
                                    {bed.ward_name} — {bed.bed_number}
                                </option>
                            ))}
                        </select>
                        {errors.bed_id && (
                            <p className="text-sm text-destructive">Bed is required</p>
                        )}
                    </div>

                    {/* Provider select */}
                    <div className="space-y-1.5">
                        <Label htmlFor="provider_id">Attending Doctor</Label>
                        <select
                            id="provider_id"
                            className="h-9 w-full rounded-md border bg-transparent px-3 text-sm"
                            {...register("provider_id", { valueAsNumber: true })}
                        >
                            <option value="">Select a doctor...</option>
                            {doctors.map((doctor) => (
                                <option key={doctor.id} value={doctor.id}>
                                    {doctor.full_name}
                                </option>
                            ))}
                        </select>
                        {errors.provider_id && (
                            <p className="text-sm text-destructive">Doctor is required</p>
                        )}
                    </div>

                    {/* Reason */}
                    <div className="space-y-1.5">
                        <Label htmlFor="admission_reason">Reason (optional)</Label>
                        <Textarea id="admission_reason" {...register("admission_reason")} />
                    </div>

                    {createAdmission.error && (
                        <p className="text-sm text-destructive">{createAdmission.error.message}</p>
                    )}

                    <DialogFooter>
                        <Button type="submit" disabled={createAdmission.isPending}>
                            {createAdmission.isPending ? "Admitting..." : "Admit Patient"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}