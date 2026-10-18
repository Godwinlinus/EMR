import { useState, useEffect, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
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
    DialogDescription,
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
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Plus,
    Check,
    ChevronsUpDown,
    UserRound,
    BedDouble,
    Stethoscope,
    ClipboardList,
    Search,
    X,
    LoaderCircle,
    AlertCircle,
    Building2,
    CalendarDays,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CreateAdmissionDialogProps {
    trigger?: React.ReactNode;
}

export function CreateAdmissionDialog({
    trigger,
}: CreateAdmissionDialogProps) {
    const [open, setOpen] = useState(false);
    const [patientPopoverOpen, setPatientPopoverOpen] = useState(false);
    const [patientSearch, setPatientSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    useEffect(() => {
        const timeout = setTimeout(
            () => setDebouncedSearch(patientSearch.trim()),
            300
        );

        return () => clearTimeout(timeout);
    }, [patientSearch]);

    const user = useAuthStore((state) => state.user);

    const createAdmission = useCreateAdmission();

    const { data: beds, isLoading: bedsLoading } = useBeds();
    const { data: usersPage, isLoading: usersLoading } = useUsers({
        limit: 100,
    });

    const {
        data: patientsPage,
        isLoading: patientsLoading,
        isError: patientsError,
    } = usePatientSearch({
        search: debouncedSearch,
        limit: 10,
    });

    const patients = patientsPage?.data ?? [];

    const availableBeds = useMemo(
        () => beds?.filter((bed) => bed.status === "available") ?? [],
        [beds]
    );

    const doctors = useMemo(
        () =>
            usersPage?.data.filter((u) =>
                u.roles?.includes("DOCTOR")
            ) ?? [],
        [usersPage]
    );

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        reset,
        control,
        formState: { errors },
    } = useForm<CreateInput>({
        resolver: zodResolver(createAdmissionSchema),
        defaultValues: {
            admission_reason: "",
        },
    });

    useEffect(() => {
        if (
            open &&
            user &&
            doctors.some((doctor) => doctor.id === user.id)
        ) {
            setValue("provider_id", user.id);
        }
    }, [open, doctors, user, setValue]);

    const selectedPatientId = watch("patient_id");
    const selectedBedId = watch("bed_id");
    const selectedProviderId = watch("provider_id");

    // Keep the selected patient visible even when it is not in the
    // current search results.
    const selectedPatient = patients.find(
        (patient) => patient.id === selectedPatientId
    );

    const selectedBed = availableBeds.find(
        (bed) => bed.id === selectedBedId
    );

    const selectedDoctor = doctors.find(
        (doctor) => doctor.id === selectedProviderId
    );

    const onSubmit = async (data: CreateInput) => {
        try {
            await createAdmission.mutateAsync(data);
            reset();
            setPatientSearch("");
            setDebouncedSearch("");
            setOpen(false);
        } catch {
            // Mutation error is displayed in the form.
        }
    };

    const handleOpenChange = (nextOpen: boolean) => {
        if (createAdmission.isPending) return;

        setOpen(nextOpen);

        if (!nextOpen) {
            setPatientPopoverOpen(false);
            setPatientSearch("");
            setDebouncedSearch("");
            reset();
        }
    };

    const fieldLabel =
        "text-sm font-medium text-foreground";

    const selectClassName = cn(
        "flex h-11 w-full rounded-lg border border-input",
        "bg-background px-3 text-sm shadow-sm",
        "outline-none transition-colors",
        "focus-visible:border-ring focus-visible:ring-2",
        "focus-visible:ring-ring/20",
        "disabled:cursor-not-allowed disabled:opacity-50"
    );

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger>
                {trigger ?? (
                    <Button className="gap-2 shadow-sm">
                        <Plus className="h-4 w-4" />
                        Admit Patient
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent className="max-h-[90dvh] gap-0 overflow-hidden p-0 sm:max-w-2xl">
                {/* Header */}
                <div className="border-b bg-muted/20 px-6 py-5 sm:px-7">
                    <DialogHeader className="text-left">
                        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <BedDouble className="h-5 w-5" />
                        </div>

                        <DialogTitle className="text-xl font-semibold tracking-tight">
                            Admit a patient
                        </DialogTitle>

                        <DialogDescription className="max-w-lg text-sm leading-relaxed">
                            Create an inpatient admission by selecting
                            the patient, assigning an available bed, and
                            choosing the attending doctor.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5">
                            <CalendarDays className="h-3.5 w-3.5" />
                            {new Date().toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                            })}
                        </span>

                        <span className="flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5">
                            <BedDouble className="h-3.5 w-3.5" />
                            {bedsLoading
                                ? "Checking beds..."
                                : `${availableBeds.length} beds available`}
                        </span>
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex min-h-0 flex-col"
                >
                    <div className="max-h-[calc(90dvh-230px)] space-y-7 overflow-y-auto px-6 py-6 sm:px-7">
                        {/* Section 1: Patient */}
                        <section className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                    <UserRound className="h-4 w-4" />
                                </div>

                                <div>
                                    <h3 className="text-sm font-semibold">
                                        Patient information
                                    </h3>
                                    <p className="text-xs text-muted-foreground">
                                        Select the patient to admit
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className={fieldLabel}>
                                    Patient <span className="text-destructive">*</span>
                                </Label>

                                <Controller
                                    name="patient_id"
                                    control={control}
                                    render={({ field }) => (
                                        <Popover
                                            open={patientPopoverOpen}
                                            onOpenChange={setPatientPopoverOpen}
                                        >
                                            <PopoverTrigger>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    role="combobox"
                                                    aria-expanded={patientPopoverOpen}
                                                    className={cn(
                                                        "h-auto min-h-12 w-full justify-between rounded-lg px-3 py-2.5 text-left font-normal",
                                                        !selectedPatient &&
                                                            "text-muted-foreground",
                                                        errors.patient_id &&
                                                            "border-destructive"
                                                    )}
                                                >
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted">
                                                            <UserRound className="h-4 w-4" />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="truncate text-sm font-medium text-foreground">
                                                                {selectedPatient
                                                                    ? `${selectedPatient.first_name} ${selectedPatient.last_name}`
                                                                    : field.value
                                                                      ? `Patient #${field.value}`
                                                                      : "Search for a patient"}
                                                            </p>

                                                            <p className="truncate text-xs text-muted-foreground">
                                                                {selectedPatient
                                                                    ? selectedPatient.patient_number
                                                                    : "Search by patient name or number"}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 text-muted-foreground" />
                                                </Button>
                                            </PopoverTrigger>

                                            <PopoverContent
                                                align="start"
                                                className="w-[--radix-popover-trigger-width] min-w-[300px] p-0"
                                            >
                                                <Command shouldFilter={false}>
                                                    <div className="flex items-center border-b px-3">
                                                        <Search className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />

                                                        <CommandInput
                                                            placeholder="Name or patient number..."
                                                            value={patientSearch}
                                                            onValueChange={setPatientSearch}
                                                        />

                                                        {patientSearch && (
                                                            <button
                                                                type="button"
                                                                aria-label="Clear patient search"
                                                                onClick={() => {
                                                                    setPatientSearch("");
                                                                    setDebouncedSearch("");
                                                                }}
                                                                className="rounded p-1 text-muted-foreground hover:text-foreground"
                                                            >
                                                                <X className="h-4 w-4" />
                                                            </button>
                                                        )}
                                                    </div>

                                                    <CommandList className="max-h-64">
                                                        {patientsLoading ? (
                                                            <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                                                                <LoaderCircle className="h-4 w-4 animate-spin" />
                                                                Searching patients...
                                                            </div>
                                                        ) : patientsError ? (
                                                            <div className="px-4 py-6 text-center text-sm text-destructive">
                                                                Unable to search patients. Try again.
                                                            </div>
                                                        ) : (
                                                            <CommandEmpty>
                                                                {debouncedSearch.length === 0
                                                                    ? "Enter a name or patient number to search."
                                                                    : "No matching patients found."}
                                                            </CommandEmpty>
                                                        )}

                                                        {!patientsLoading &&
                                                            !patientsError &&
                                                            patients.map((patient) => (
                                                                <CommandItem
                                                                    key={patient.id}
                                                                    value={String(patient.id)}
                                                                    onSelect={() => {
                                                                        field.onChange(patient.id);
                                                                        setPatientPopoverOpen(false);
                                                                    }}
                                                                    className="cursor-pointer gap-3 px-3 py-3"
                                                                >
                                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                                                                        {`${patient.first_name?.[0] ?? ""}${patient.last_name?.[0] ?? ""}`.toUpperCase()}
                                                                    </div>

                                                                    <div className="min-w-0 flex-1">
                                                                        <p className="truncate text-sm font-medium">
                                                                            {patient.first_name} {patient.last_name}
                                                                        </p>
                                                                        <p className="text-xs text-muted-foreground">
                                                                            {patient.patient_number}
                                                                        </p>
                                                                    </div>

                                                                    <Check
                                                                        className={cn(
                                                                            "h-4 w-4 shrink-0",
                                                                            field.value === patient.id
                                                                                ? "opacity-100"
                                                                                : "opacity-0"
                                                                        )}
                                                                    />
                                                                </CommandItem>
                                                            ))}
                                                    </CommandList>
                                                </Command>
                                            </PopoverContent>
                                        </Popover>
                                    )}
                                />

                                {errors.patient_id && (
                                    <p className="flex items-center gap-1.5 text-xs text-destructive">
                                        <AlertCircle className="h-3.5 w-3.5" />
                                        Please select a patient.
                                    </p>
                                )}
                            </div>
                        </section>

                        <div className="border-t" />

                        {/* Section 2: Bed assignment */}
                        <section className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                    <Building2 className="h-4 w-4" />
                                </div>

                                <div>
                                    <h3 className="text-sm font-semibold">
                                        Bed assignment
                                    </h3>
                                    <p className="text-xs text-muted-foreground">
                                        Assign an available bed to the patient
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label
                                    htmlFor="bed_id"
                                    className={fieldLabel}
                                >
                                    Ward and bed <span className="text-destructive">*</span>
                                </Label>

                                <select
                                    id="bed_id"
                                    disabled={bedsLoading || availableBeds.length === 0}
                                    className={cn(
                                        selectClassName,
                                        errors.bed_id && "border-destructive"
                                    )}
                                    {...register("bed_id", {
                                        valueAsNumber: true,
                                    })}
                                >
                                    <option value="">
                                        {bedsLoading
                                            ? "Loading available beds..."
                                            : availableBeds.length === 0
                                              ? "No available beds"
                                              : "Select ward and bed"}
                                    </option>

                                    {availableBeds.map((bed) => (
                                        <option key={bed.id} value={bed.id}>
                                            {bed.ward_name} · Bed {bed.bed_number}
                                        </option>
                                    ))}
                                </select>

                                {selectedBed && (
                                    <div className="flex items-center gap-2 rounded-lg border border-emerald-600/20 bg-emerald-500/5 px-3 py-2.5">
                                        <Check className="h-4 w-4 text-emerald-600" />
                                        <p className="text-xs text-emerald-700 dark:text-emerald-400">
                                            Bed selected: {selectedBed.ward_name} · {selectedBed.bed_number}
                                        </p>
                                    </div>
                                )}

                                {errors.bed_id && (
                                    <p className="flex items-center gap-1.5 text-xs text-destructive">
                                        <AlertCircle className="h-3.5 w-3.5" />
                                        Please select an available bed.
                                    </p>
                                )}
                            </div>
                        </section>

                        <div className="border-t" />

                        {/* Section 3: Attending doctor */}
                        <section className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                    <Stethoscope className="h-4 w-4" />
                                </div>

                                <div>
                                    <h3 className="text-sm font-semibold">
                                        Care team
                                    </h3>
                                    <p className="text-xs text-muted-foreground">
                                        Assign the attending doctor
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label
                                    htmlFor="provider_id"
                                    className={fieldLabel}
                                >
                                    Attending doctor <span className="text-destructive">*</span>
                                </Label>

                                <select
                                    id="provider_id"
                                    disabled={usersLoading}
                                    className={cn(
                                        selectClassName,
                                        errors.provider_id &&
                                            "border-destructive"
                                    )}
                                    {...register("provider_id", {
                                        valueAsNumber: true,
                                    })}
                                >
                                    <option value="">
                                        {usersLoading
                                            ? "Loading doctors..."
                                            : "Select attending doctor"}
                                    </option>

                                    {doctors.map((doctor) => (
                                        <option
                                            key={doctor.id}
                                            value={doctor.id}
                                        >
                                            {doctor.full_name}
                                            {doctor.id === user?.id
                                                ? " (You)"
                                                : ""}
                                        </option>
                                    ))}
                                </select>

                                {selectedDoctor && (
                                    <p className="text-xs text-muted-foreground">
                                        Assigned to {selectedDoctor.full_name}
                                    </p>
                                )}

                                {errors.provider_id && (
                                    <p className="flex items-center gap-1.5 text-xs text-destructive">
                                        <AlertCircle className="h-3.5 w-3.5" />
                                        Please select an attending doctor.
                                    </p>
                                )}
                            </div>
                        </section>

                        <div className="border-t" />

                        {/* Section 4: Clinical details */}
                        <section className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                    <ClipboardList className="h-4 w-4" />
                                </div>

                                <div>
                                    <h3 className="text-sm font-semibold">
                                        Admission details
                                    </h3>
                                    <p className="text-xs text-muted-foreground">
                                        Document the reason for admission
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label
                                    htmlFor="admission_reason"
                                    className={fieldLabel}
                                >
                                    Reason for admission
                                    <span className="ml-1 font-normal text-muted-foreground">
                                        (Optional)
                                    </span>
                                </Label>

                                <Textarea
                                    id="admission_reason"
                                    placeholder="Enter the presenting complaint, working diagnosis, or reason for inpatient care..."
                                    rows={4}
                                    maxLength={2000}
                                    className="min-h-24 resize-y rounded-lg"
                                    {...register("admission_reason")}
                                />

                                <p className="text-xs text-muted-foreground">
                                    Record a concise clinical indication
                                    for admission.
                                </p>
                            </div>
                        </section>

                        {createAdmission.error && (
                            <div
                                role="alert"
                                className="flex gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3.5"
                            >
                                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                                <div>
                                    <p className="text-sm font-medium text-destructive">
                                        Admission could not be created
                                    </p>
                                    <p className="mt-1 break-words text-xs text-muted-foreground">
                                        {createAdmission.error.message}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <DialogFooter className="flex-row justify-end gap-2 border-t bg-muted/20 px-6 py-4 sm:px-7">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={createAdmission.isPending}
                            onClick={() => handleOpenChange(false)}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={
                                createAdmission.isPending ||
                                bedsLoading ||
                                usersLoading ||
                                availableBeds.length === 0 ||
                                doctors.length === 0
                            }
                            className="min-w-40 gap-2"
                        >
                            {createAdmission.isPending ? (
                                <>
                                    <LoaderCircle className="h-4 w-4 animate-spin" />
                                    Creating admission...
                                </>
                            ) : (
                                <>
                                    <Plus className="h-4 w-4" />
                                    Admit patient
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}