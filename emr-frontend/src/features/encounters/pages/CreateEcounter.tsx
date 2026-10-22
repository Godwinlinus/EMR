
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Activity,
    ArrowLeft,
    Check,
    CheckCircle2,
    ChevronDown,
    ClipboardList,
    Clock3,
    Search,
    Stethoscope,
    UserRound,
    UsersRound,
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
import { cn } from "@/lib/utils";

const ENCOUNTER_TYPES = [
    {
        value: "outpatient",
        label: "Outpatient",
        description: "Clinic or ambulatory visit",
        icon: UsersRound,
    },
    {
        value: "inpatient",
        label: "Inpatient",
        description: "Hospital admission care",
        icon: BuildingIcon,
    },
    {
        value: "emergency",
        label: "Emergency",
        description: "Urgent clinical assessment",
        icon: Activity,
    },
] as const;

const inputClass =
    "h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-60";

const fieldErrorClass = "mt-1.5 text-xs font-medium text-destructive";

function BuildingIcon({ className }: { className?: string }) {
    return <Stethoscope className={className} />;
}

export default function CreateEncounterPage() {
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);
    const createEncounter = useCreateEncounter();

    const [patientOpen, setPatientOpen] = useState(false);
    const [patientSearch, setPatientSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [selectedPatient, setSelectedPatient] = useState<{
        id: number;
        first_name: string;
        last_name: string;
        patient_number?: string;
    } | null>(null);

    const defaultApplied = useRef(false);

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<CreateInput>({
        resolver: zodResolver(createEncounterSchema),
        mode: "onBlur",
    });

    const encounterType = watch("encounter_type");

    useEffect(() => {
        const timeout = setTimeout(
            () => setDebouncedSearch(patientSearch.trim()),
            300,
        );

        return () => clearTimeout(timeout);
    }, [patientSearch]);

    const {
        data: patientsPage,
        isFetching: patientsLoading,
        isError: patientsError,
    } = usePatientSearch(
        { search: debouncedSearch, limit: 10 },
        { enabled: debouncedSearch.length > 0 },
    );

    const patients = debouncedSearch
        ? (patientsPage?.data ?? [])
        : [];

    const { data: usersPage, isLoading: usersLoading } = useUsers({
        limit: 100,
    });

    const doctors =
        usersPage?.data.filter((u) => u.roles?.includes("DOCTOR")) ?? [];

    useEffect(() => {
        if (
            !defaultApplied.current &&
            user &&
            doctors.some((doctor) => doctor.id === user.id)
        ) {
            setValue("provider_id", user.id);
            defaultApplied.current = true;
        }
    }, [doctors, user, setValue]);

    const selectPatient = (patient: (typeof patients)[number]) => {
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
        setValue("patient_id", undefined as unknown as CreateInput["patient_id"], {
            shouldValidate: true,
            shouldDirty: true,
        });
    };

    const onSubmit = async (data: CreateInput) => {
        try {
            await createEncounter.mutateAsync({
                ...data,
                chief_complaint: data.chief_complaint?.trim() || undefined,
            });

            navigate("/encounters");
        } catch {
            // The mutation error is displayed in the form.
        }
    };

    const isSubmitting = createEncounter.isPending;
    const isSearching =
        patientSearch.trim() !== debouncedSearch || patientsLoading;

    return (
        <div className="mx-auto w-full max-w-4xl space-y-6 pb-10">
            {/* Page header */}
            <header className="space-y-5">
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="-ml-3 gap-2 text-muted-foreground hover:text-foreground"
                    onClick={() => navigate("/encounters")}
                >
                    <ArrowLeft className="size-4" />
                    Back to encounters
                </Button>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm font-medium text-primary">
                            <ClipboardList className="size-4" />
                            Clinical workflow
                        </div>

                        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                            Start an encounter
                        </h1>

                        <p className="max-w-xl text-sm leading-6 text-muted-foreground">
                            Register a patient visit, assign a provider, and
                            establish the clinical context for care.
                        </p>
                    </div>

                    <div className="inline-flex w-fit items-center gap-2 rounded-full border bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
                        <Clock3 className="size-3.5" />
                        New patient visit
                    </div>
                </div>
            </header>

            <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-5"
            >
                {/* Patient selection */}
                <section className="overflow-visible rounded-xl border bg-card shadow-sm">
                    <div className="flex items-start gap-3 border-b px-5 py-5 sm:px-6">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <UserRound className="size-5" />
                        </div>

                        <div className="min-w-0">
                            <h2 className="font-semibold">Patient information</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Search for an existing patient before starting
                                their encounter.
                            </p>
                        </div>

                        <span className="ml-auto shrink-0 rounded-md border px-2 py-1 text-xs text-muted-foreground">
                            Required
                        </span>
                    </div>

                    <div className="space-y-2 p-5 sm:p-6">
                        <Label htmlFor="patient-search-trigger">
                            Search patient
                        </Label>

                        <Popover
                            open={patientOpen}
                            onOpenChange={setPatientOpen}
                        >
                            <PopoverTrigger>
                                <button
                                    id="patient-search-trigger"
                                    type="button"
                                    disabled={isSubmitting}
                                    className={cn(
                                        "flex min-h-12 w-full items-center gap-3 rounded-lg border bg-background px-3.5 text-left transition-all",
                                        "hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
                                        errors.patient_id && "border-destructive",
                                        selectedPatient && "border-primary/40",
                                    )}
                                >
                                    <Search className="size-4 shrink-0 text-muted-foreground" />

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
                                        <span className="flex-1 text-sm text-muted-foreground">
                                            Search by patient name or ID...
                                        </span>
                                    )}

                                    {selectedPatient ? (
                                        <CheckCircle2 className="size-4 shrink-0 text-primary" />
                                    ) : (
                                        <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
                                    )}
                                </button>
                            </PopoverTrigger>

                            <PopoverContent
                                align="start"
                                side="bottom"
                                className="w-[min(90vw,440px)] p-0"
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
                                                Start typing to search patient
                                                records.
                                            </CommandEmpty>
                                        ) : patientsError ? (
                                            <CommandEmpty>
                                                Search failed. Please try again.
                                            </CommandEmpty>
                                        ) : isSearching ? (
                                            <CommandEmpty>
                                                <span className="inline-flex items-center gap-2">
                                                    <span className="size-3 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-primary" />
                                                    Searching patient records...
                                                </span>
                                            </CommandEmpty>
                                        ) : patients.length === 0 ? (
                                            <CommandEmpty>
                                                No matching patients found.
                                            </CommandEmpty>
                                        ) : (
                                            patients.map((patient) => (
                                                <CommandItem
                                                    key={patient.id}
                                                    value={String(patient.id)}
                                                    onSelect={() =>
                                                        selectPatient(patient)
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
                                Please select a patient to continue.
                            </p>
                        )}

                        {selectedPatient && (
                            <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/[0.04] p-3">
                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium">
                                        Patient selected
                                    </p>
                                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                        Confirm that this is the correct
                                        patient before creating the encounter.
                                    </p>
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
                                    <X className="size-4" />
                                </Button>
                            </div>
                        )}

                        <p className="text-xs text-muted-foreground">
                            Search existing records to avoid duplicate patient
                            registrations.
                        </p>
                    </div>
                </section>

                {/* Encounter details */}
                <section className="rounded-xl border bg-card shadow-sm">
                    <div className="flex items-start gap-3 border-b px-5 py-5 sm:px-6">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Stethoscope className="size-5" />
                        </div>

                        <div>
                            <h2 className="font-semibold">Encounter details</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Define the visit type and responsible provider.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-6 p-5 sm:p-6">
                        <fieldset className="space-y-3">
                            <legend className="text-sm font-medium">
                                Encounter type
                                <span className="ml-1 text-destructive">*</span>
                            </legend>

                            <div className="grid gap-3 sm:grid-cols-3">
                                {ENCOUNTER_TYPES.map((type) => {
                                    const Icon = type.icon;
                                    const selected =
                                        encounterType === type.value;

                                    return (
                                        <label
                                            key={type.value}
                                            className={cn(
                                                "relative flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all",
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
                                                {...register("encounter_type")}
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

                        <div className="space-y-2">
                            <Label htmlFor="provider_id">
                                Responsible provider
                                <span className="ml-1 text-destructive">*</span>
                            </Label>

                            <div className="relative">
                                <Stethoscope className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                <select
                                    id="provider_id"
                                    disabled={usersLoading || isSubmitting}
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
                                        {usersLoading
                                            ? "Loading providers..."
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

                            {errors.provider_id && (
                                <p className={fieldErrorClass}>
                                    Please select a responsible provider.
                                </p>
                            )}

                            <p className="text-xs leading-5 text-muted-foreground">
                                The provider responsible for this encounter.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Clinical context */}
                <section className="rounded-xl border bg-card shadow-sm">
                    <div className="flex items-start gap-3 border-b px-5 py-5 sm:px-6">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Activity className="size-5" />
                        </div>

                        <div>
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

                    <div className="space-y-2 p-5 sm:p-6">
                        <Label htmlFor="chief_complaint">
                            Chief complaint
                        </Label>

                        <Textarea
                            id="chief_complaint"
                            placeholder="e.g. Fever and headache for 3 days..."
                            disabled={isSubmitting}
                            className="min-h-28 resize-y rounded-lg leading-6"
                            aria-invalid={Boolean(errors.chief_complaint)}
                            {...register("chief_complaint")}
                        />

                        {errors.chief_complaint && (
                            <p className={fieldErrorClass}>
                                {errors.chief_complaint.message}
                            </p>
                        )}

                        <p className="text-xs leading-5 text-muted-foreground">
                            Record the presenting complaint concisely. Detailed
                            history and examination can be documented in the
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

                {/* Actions */}
                <footer className="sticky bottom-0 z-10 -mx-1 flex flex-col-reverse gap-3 border-t bg-background/95 px-1 py-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:static sm:mx-0 sm:flex-row sm:items-center sm:justify-between sm:border-0 sm:bg-transparent sm:px-0 sm:py-2 sm:backdrop-blur-none">
                    <p className="hidden text-xs text-muted-foreground md:block">
                        Verify the patient and provider before proceeding.
                    </p>

                    <div className="flex gap-3 sm:ml-auto">
                        <Button
                            type="button"
                            variant="outline"
                            className="flex-1 sm:flex-none"
                            disabled={isSubmitting}
                            onClick={() => navigate("/encounters")}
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
                </footer>
            </form>
        </div>
    );
}
