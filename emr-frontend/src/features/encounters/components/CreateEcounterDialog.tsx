
import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Activity,
    Check,
    CheckCircle2,
    ChevronDown,
    ClipboardList,
    Plus,
    Search,
    Stethoscope,
    UserRound,
    X,
} from "lucide-react";

import { createEncounterSchema } from "../schemas/schema";
import type { CreateInput } from "../schemas/schema";
import { useCreateEncounter } from "../hooks/mutations";
import { useUsers } from "@/features/users/hooks/queries";
import { usePatientSearch } from "@/features/patients/hooks/queries";
import { useAuthStore } from "@/lib/auth/authStore";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Command,
    CommandInput,
    CommandList,
    CommandItem,
    CommandEmpty,
} from "@/components/ui/command";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

import { cn } from "@/lib/utils";
import { ENCOUNTER_TYPES } from "../constants/encounterTypes";
import { inputClass } from "@/components/share/InputClass";
import { FormSection } from "@/components/share/FormSection";

interface CreateEncounterDialogProps {
    trigger?: ReactNode;
}

const fieldErrorClass =
    "mt-1.5 text-xs font-medium text-destructive";

export default function CreateEncounterPage({
    trigger,
}: CreateEncounterDialogProps) {
    const navigate = useNavigate();

    const [open, setOpen] = useState(false);
    const [patientOpen, setPatientOpen] = useState(false);
    const [patientSearch, setPatientSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [selectedPatient, setSelectedPatient] = useState<{
        id: number;
        first_name: string;
        last_name: string;
        patient_number?: string;
    } | null>(null);

    const user = useAuthStore((state) => state.user);
    const createEncounter = useCreateEncounter();

    const {
        data: usersPage,
        isLoading: doctorsLoading,
        isError: doctorsError,
    } = useUsers({ limit: 100 });

    const {
        data: patientsPage,
        isLoading: patientsLoading,
        isError: patientsError,
    } = usePatientSearch({
        search: debouncedSearch,
        limit: 10,
    });

    const doctors =
        usersPage?.data.filter((doctor) =>
            doctor.roles?.includes("DOCTOR"),
        ) ?? [];

    const patients = patientsPage?.data ?? [];

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        reset,
        formState: { errors },
    } = useForm<CreateInput>({
        resolver: zodResolver(createEncounterSchema),
        mode: "onBlur",
    });

    const encounterType = watch("encounter_type");
    const providerId = watch("provider_id");

    const isSubmitting = createEncounter.isPending;

    // Debounce patient search.
    useEffect(() => {
        const timeout = setTimeout(() => {
            setDebouncedSearch(patientSearch.trim());
        }, 300);

        return () => clearTimeout(timeout);
    }, [patientSearch]);

    // Set the authenticated doctor as the default provider.
    useEffect(() => {
        if (
            open &&
            user &&
            providerId == null &&
            doctors.some((doctor) => doctor.id === user.id)
        ) {
            setValue("provider_id", user.id);
        }
    }, [open, user, doctors, providerId, setValue]);

    // Reset the form when the dialog closes.
    useEffect(() => {
        if (!open) {
            reset();
            setSelectedPatient(null);
            setPatientSearch("");
            setDebouncedSearch("");
            setPatientOpen(false);
        }
    }, [open, reset]);

    const selectPatient = (
        patient: (typeof patients)[number],
    ) => {
        setSelectedPatient(patient);

        setValue("patient_id", patient.id, {
            shouldValidate: true,
            shouldDirty: true,
        });

        setPatientSearch("");
        setDebouncedSearch("");
        setPatientOpen(false);
    };

    const clearPatient = () => {
        setSelectedPatient(null);

        setValue(
            "patient_id",
            undefined as unknown as CreateInput["patient_id"],
            {
                shouldValidate: true,
                shouldDirty: true,
            },
        );
    };

    const onSubmit = async (data: CreateInput) => {
        try {
            await createEncounter.mutateAsync({
                ...data,
                chief_complaint:
                    data.chief_complaint?.trim() || undefined,
            });

            setOpen(false);
            navigate("/encounters");
        } catch {
            // Mutation error is displayed below.
        }
    };

    const isSearching =
        patientSearch.trim() !== debouncedSearch ||
        patientsLoading;

    const handleOpenChange = (nextOpen: boolean) => {
        if (isSubmitting) return;
        setOpen(nextOpen);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger>
                {trigger ?? (
                    <Button className="h-10 w-full gap-2 shadow-sm sm:w-auto">
                        <Plus className="size-4" />
                        New Encounter
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent
                className={cn(
                    "flex max-h-[94dvh] w-[calc(100%-1rem)]",
                    "max-w-2xl flex-col gap-0 overflow-hidden rounded-xl p-0",
                    "sm:max-h-[92dvh] sm:w-[calc(100%-2rem)] sm:rounded-2xl",
                    "lg:max-w-3xl",
                )}
            >
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                    className="flex min-h-0 flex-1 flex-col overflow-hidden"
                >
                    {/* Header */}
                    <div className="shrink-0 border-b bg-muted/20 px-4 py-4 sm:px-6 sm:py-5">
                        <DialogHeader className="text-left">
                            <div className="flex min-w-0 items-start gap-3">
                                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <ClipboardList className="size-5" />
                                </div>

                                <div className="min-w-0">
                                    <DialogTitle className="text-xl font-bold tracking-tight">
                                        Start an encounter
                                    </DialogTitle>

                                    <DialogDescription className="mt-1.5 leading-5">
                                        Register a patient visit, assign a
                                        provider, and establish the clinical
                                        context for care.
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>
                    </div>

                    {/* Scrollable form content */}
                    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 sm:space-y-6 sm:p-6">

                        {/* Patient details */}
                        <FormSection
                            icon={UserRound}
                            title="Patient details"
                            description="Search for an existing patient record."
                        >
                            <div className="space-y-2">
                                <Label htmlFor="patient-search">
                                    Patient{" "}
                                    <span className="text-destructive">*</span>
                                </Label>

                                <Popover
                                    open={patientOpen}
                                    onOpenChange={setPatientOpen}
                                >
                                    <PopoverTrigger>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            role="combobox"
                                            aria-expanded={patientOpen}
                                            aria-invalid={!!errors.patient_id}
                                            disabled={isSubmitting}
                                            className={cn(
                                                "flex min-h-12 w-full items-center gap-3 rounded-lg border bg-background px-3.5 text-left",
                                                "hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-primary/20",
                                                errors.patient_id &&
                                                    "border-destructive",
                                                selectedPatient &&
                                                    "border-primary/40",
                                            )}
                                        >
                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                                                <Search className="size-4 text-muted-foreground" />
                                            </div>

                                            {selectedPatient ? (
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-sm font-medium">
                                                        {selectedPatient.first_name}{" "}
                                                        {selectedPatient.last_name}
                                                    </span>

                                                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                                                        {selectedPatient.patient_number
                                                            ? `Patient ID: ${selectedPatient.patient_number}`
                                                            : `Patient record #${selectedPatient.id}`}
                                                    </span>
                                                </span>
                                            ) : (
                                                <span className="flex-1 text-left text-sm text-muted-foreground">
                                                    Search by patient name or ID...
                                                </span>
                                            )}

                                            {selectedPatient ? (
                                                <CheckCircle2 className="size-4 shrink-0 text-primary" />
                                            ) : (
                                                <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
                                            )}
                                        </Button>
                                    </PopoverTrigger>

                                    <PopoverContent
                                        align="start"
                                        className="w-[--radix-popover-trigger-width] max-w-[calc(100vw-2rem)] p-0"
                                    >
                                        <Command shouldFilter={false}>
                                            <CommandInput
                                                placeholder="Enter patient name or number..."
                                                value={patientSearch}
                                                onValueChange={setPatientSearch}
                                            />

                                            <CommandList className="max-h-64">
                                                {!patientSearch.trim() ? (
                                                    <CommandEmpty>
                                                        Start typing to search
                                                        patient records.
                                                    </CommandEmpty>
                                                ) : patientsError ? (
                                                    <CommandEmpty>
                                                        Search failed. Please
                                                        try again.
                                                    </CommandEmpty>
                                                ) : isSearching ? (
                                                    <CommandEmpty>
                                                        <span className="inline-flex items-center gap-2">
                                                            <span className="size-3 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-primary" />
                                                            Searching patient
                                                            records...
                                                        </span>
                                                    </CommandEmpty>
                                                ) : patients.length === 0 ? (
                                                    <CommandEmpty>
                                                        No matching patients
                                                        found.
                                                    </CommandEmpty>
                                                ) : (
                                                    patients.map((patient) => (
                                                        <CommandItem
                                                            key={patient.id}
                                                            value={String(patient.id)}
                                                            onSelect={() =>
                                                                selectPatient(
                                                                    patient,
                                                                )
                                                            }
                                                            className="cursor-pointer gap-3 px-3 py-3"
                                                        >
                                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                                                <UserRound className="size-4" />
                                                            </div>

                                                            <div className="min-w-0 flex-1">
                                                                <p className="truncate text-sm font-medium">
                                                                    {patient.first_name}{" "}
                                                                    {patient.last_name}
                                                                </p>

                                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                                    {patient.patient_number
                                                                        ? `ID: ${patient.patient_number}`
                                                                        : `Record #${patient.id}`}
                                                                </p>
                                                            </div>

                                                            {selectedPatient?.id ===
                                                                patient.id && (
                                                                <Check className="size-4 text-primary" />
                                                            )}
                                                        </CommandItem>
                                                    ))
                                                )}
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>

                                {errors.patient_id && (
                                    <p className={fieldErrorClass}>
                                        {errors.patient_id.message}
                                    </p>
                                )}

                                {selectedPatient && (
                                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary/[0.04] p-3">
                                        <div className="flex min-w-0 items-center gap-2">
                                            <Check className="size-4 shrink-0 text-primary" />

                                            <div className="min-w-0">
                                                <p className="text-xs font-medium">
                                                    Patient selected
                                                </p>

                                                <p className="truncate text-xs text-muted-foreground">
                                                    {selectedPatient.patient_number ??
                                                        `Record #${selectedPatient.id}`}
                                                </p>
                                            </div>
                                        </div>

                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="size-8 shrink-0"
                                            aria-label="Remove selected patient"
                                            disabled={isSubmitting}
                                            onClick={clearPatient}
                                        >
                                            <X className="size-3.5" />
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </FormSection>

                        <div className="border-t" />

                        {/* Encounter details */}
                        <FormSection
                            icon={Stethoscope}
                            title="Encounter details"
                            description="Define the visit type and responsible provider."
                        >
                            <div className="space-y-6">
                                {/* Encounter type */}
                                <fieldset className="space-y-3">
                                    <legend className="text-sm font-medium">
                                        Encounter type
                                        <span className="ml-1 text-destructive">
                                            *
                                        </span>
                                    </legend>

                                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                        {ENCOUNTER_TYPES.map((type) => {
                                            const Icon = type.icon;
                                            const selected =
                                                encounterType === type.value;

                                            return (
                                                <label
                                                    key={type.value}
                                                    className={cn(
                                                        "relative flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-all sm:p-4",
                                                        "hover:border-primary/50 hover:bg-muted/30",
                                                        selected
                                                            ? "border-primary bg-primary/[0.05] ring-1 ring-primary/20"
                                                            : "border-border",
                                                        isSubmitting &&
                                                            "cursor-not-allowed opacity-60",
                                                    )}
                                                >
                                                    <input
                                                        type="radio"
                                                        value={type.value}
                                                        disabled={isSubmitting}
                                                        className="sr-only"
                                                        {...register(
                                                            "encounter_type",
                                                        )}
                                                    />

                                                    <span
                                                        className={cn(
                                                            "flex size-9 shrink-0 items-center justify-center rounded-lg",
                                                            selected
                                                                ? "bg-primary/10 text-primary"
                                                                : "bg-muted text-muted-foreground",
                                                        )}
                                                    >
                                                        <Icon className="size-4" />
                                                    </span>

                                                    <span className="min-w-0 flex-1">
                                                        <span className="block text-sm font-medium">
                                                            {type.label}
                                                        </span>

                                                        <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                                                            {type.description}
                                                        </span>
                                                    </span>

                                                    <span
                                                        className={cn(
                                                            "flex size-4 shrink-0 items-center justify-center rounded-full border",
                                                            selected
                                                                ? "border-primary bg-primary text-primary-foreground"
                                                                : "border-muted-foreground/40",
                                                        )}
                                                    >
                                                        {selected && (
                                                            <Check className="size-3" />
                                                        )}
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>

                                    {errors.encounter_type && (
                                        <p className={fieldErrorClass}>
                                            {errors.encounter_type.message}
                                        </p>
                                    )}
                                </fieldset>

                                {/* Provider */}
                                <div className="space-y-2">
                                    <Label htmlFor="provider_id">
                                        Responsible provider
                                        <span className="ml-1 text-destructive">
                                            *
                                        </span>
                                    </Label>

                                    <div className="relative">
                                        <Stethoscope className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                        <select
                                            id="provider_id"
                                            disabled={
                                                doctorsLoading ||
                                                doctorsError ||
                                                isSubmitting
                                            }
                                            className={cn(
                                                inputClass,
                                                "appearance-none pl-10 pr-10",
                                                errors.provider_id &&
                                                    "border-destructive",
                                            )}
                                            {...register("provider_id", {
                                                valueAsNumber: true,
                                            })}
                                        >
                                            <option value="">
                                                {doctorsLoading
                                                    ? "Loading providers..."
                                                    : doctorsError
                                                      ? "Unable to load providers"
                                                      : "Select a responsible doctor"}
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

                                        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                    </div>

                                    {doctorsError && (
                                        <p className="text-xs text-destructive">
                                            Unable to load providers. Please
                                            refresh and try again.
                                        </p>
                                    )}

                                    {errors.provider_id && (
                                        <p className={fieldErrorClass}>
                                            {errors.provider_id.message ??
                                                "Please select a responsible provider."}
                                        </p>
                                    )}

                                    <p className="text-xs leading-5 text-muted-foreground">
                                        The doctor responsible for managing
                                        this encounter.
                                    </p>
                                </div>
                            </div>
                        </FormSection>

                        {/* Clinical context */}
                        <section className="rounded-xl border bg-card shadow-sm">
                            <div className="flex items-start gap-3 border-b px-4 py-4 sm:px-6 sm:py-5">
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                    <Activity className="size-5" />
                                </div>

                                <div className="min-w-0">
                                    <h2 className="font-semibold">
                                        Clinical context
                                    </h2>

                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Capture the main reason for the visit.
                                    </p>
                                </div>

                                <span className="ml-auto shrink-0 rounded-md border px-2 py-1 text-xs text-muted-foreground">
                                    Optional
                                </span>
                            </div>

                            <div className="space-y-2 p-4 sm:p-6">
                                <Label htmlFor="chief_complaint">
                                    Chief complaint
                                </Label>

                                <Textarea
                                    id="chief_complaint"
                                    placeholder="e.g. Fever and headache for 3 days..."
                                    disabled={isSubmitting}
                                    className="min-h-28 resize-y rounded-lg leading-6"
                                    aria-invalid={Boolean(
                                        errors.chief_complaint,
                                    )}
                                    {...register("chief_complaint")}
                                />

                                {errors.chief_complaint && (
                                    <p className={fieldErrorClass}>
                                        {errors.chief_complaint.message}
                                    </p>
                                )}

                                <p className="text-xs leading-5 text-muted-foreground">
                                    Record the presenting complaint
                                    concisely. Detailed history and
                                    examination can be documented in the
                                    appropriate clinical workflow.
                                </p>
                            </div>
                        </section>

                        {/* Submission error */}
                        {createEncounter.error && (
                            <div
                                role="alert"
                                className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4"
                            >
                                <Activity className="mt-0.5 size-4 shrink-0 text-destructive" />

                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-destructive">
                                        Unable to start encounter
                                    </p>

                                    <p className="mt-1 break-words text-sm text-muted-foreground">
                                        {createEncounter.error.message ||
                                            "An unexpected error occurred. Please try again."}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <footer className="z-10 shrink-0 border-t bg-background/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:px-6 sm:py-4">
                        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="hidden text-xs text-muted-foreground md:block">
                                Verify the patient and provider before
                                proceeding.
                            </p>

                            <div className="flex gap-3 sm:ml-auto">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="flex-1 sm:flex-none"
                                    disabled={isSubmitting}
                                    onClick={() => setOpen(false)}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    type="submit"
                                    className="flex-1 gap-2 sm:min-w-44 sm:flex-none"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
                                            Starting encounter...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 className="size-4" />
                                            Start encounter
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </footer>
                </form>
            </DialogContent>
        </Dialog>
    );
}
