import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { createAppointmentSchema } from "../schemas/schema";
import type { CreateInput } from "../types";
import { useCreateAppointment } from "../hooks/mutations";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
    Plus,
    Check,
    ChevronsUpDown,
    CalendarDays,
    Clock3,
    UserRound,
    Stethoscope,
    Search,
    ClipboardList,
    AlertCircle,
    LoaderCircle,
    X,
    CalendarCheck,
    ShieldCheck,
} from "lucide-react";

import { cn } from "@/lib/utils";

interface CreateAppointmentDialogProps {
    trigger?: React.ReactNode;
    defaultDate?: string;
}

const inputClass =
    "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function toISOStringFromLocal(localDateTime: string): string {
    const date = new Date(localDateTime);

    if (Number.isNaN(date.getTime())) {
        throw new Error("Please enter a valid appointment date and time.");
    }

    return date.toISOString();
}

function getDefaultStart(date?: string) {
    return `${date || getTodayISO()}T09:00`;
}

function getDefaultEnd(date?: string) {
    return `${date || getTodayISO()}T09:30`;
}

function getTodayISO() {
    const now = new Date();

    return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
    ].join("-");
}

function FormSection({
    icon: Icon,
    title,
    description,
    children,
}: {
    icon: typeof UserRound;
    title: string;
    description: string;
    children: React.ReactNode;
}) {
    return (
        <section className="space-y-4">
            <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/40 text-muted-foreground">
                    <Icon className="size-4" />
                </div>

                <div className="min-w-0 pt-0.5">
                    <h3 className="text-sm font-semibold">{title}</h3>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        {description}
                    </p>
                </div>
            </div>

            <div className="space-y-4 pl-0 sm:pl-12">{children}</div>
        </section>
    );
}

function FieldError({ message }: { message?: string }) {
    if (!message) return null;

    return (
        <p className="flex items-start gap-1.5 text-xs text-destructive">
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
            <span>{message}</span>
        </p>
    );
}

export function CreateAppointmentDialog({
    trigger,
    defaultDate,
}: CreateAppointmentDialogProps) {
    const [open, setOpen] = useState(false);
    const [patientPopoverOpen, setPatientPopoverOpen] = useState(false);
    const [patientSearch, setPatientSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const user = useAuthStore((state) => state.user);
    const createAppointment = useCreateAppointment();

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
        setError,
        clearErrors,
        formState: { errors },
    } = useForm<CreateInput>({
        resolver: zodResolver(createAppointmentSchema),
        defaultValues: {
            scheduled_start: getDefaultStart(defaultDate),
            scheduled_end: getDefaultEnd(defaultDate),
        },
    });

    const isPending = createAppointment.isPending;
    const selectedPatientId = watch("patient_id");
    const selectedProviderId = watch("provider_id");
    const scheduledStart = watch("scheduled_start");
    const scheduledEnd = watch("scheduled_end");

    const selectedPatient = patients.find(
        (patient) => patient.id === selectedPatientId,
    );

    const selectedDoctor = doctors.find(
        (doctor) => doctor.id === selectedProviderId,
    );

    // Debounce patient searches to avoid requesting on every keystroke.
    useEffect(() => {
        const timeout = setTimeout(() => {
            setDebouncedSearch(patientSearch.trim());
        }, 300);

        return () => clearTimeout(timeout);
    }, [patientSearch]);

    // Set a sensible default provider when the doctor list becomes available.
    useEffect(() => {
        if (!open || !user || doctors.length === 0) return;

        const loggedInDoctor = doctors.find(
            (doctor) => doctor.id === user.id,
        );

        if (loggedInDoctor && !watch("provider_id")) {
            setValue("provider_id", loggedInDoctor.id, {
                shouldValidate: true,
            });
        }
    }, [open, user, doctors, setValue, watch]);

    // Apply the requested date each time the dialog opens.
    useEffect(() => {
        if (!open) return;

        reset({
            patient_id: undefined,
            provider_id: user && doctors.some((doctor) => doctor.id === user.id)
                ? user.id
                : undefined,
            appointment_type: "",
            scheduled_start: getDefaultStart(defaultDate),
            scheduled_end: getDefaultEnd(defaultDate),
            reason: "",
        });

        setPatientSearch("");
        setDebouncedSearch("");
        setPatientPopoverOpen(false);
    }, [open, defaultDate, reset, user, doctors]);

    const handleOpenChange = (nextOpen: boolean) => {
        if (isPending) return;
        setOpen(nextOpen);
    };

    const choosePatient = (patient: (typeof patients)[number]) => {
        setValue("patient_id", patient.id, {
            shouldValidate: true,
            shouldDirty: true,
        });

        clearErrors("patient_id");
        setPatientSearch(
            `${patient.first_name} ${patient.last_name}`,
        );
        setPatientPopoverOpen(false);
    };

    const onSubmit = async (data: CreateInput) => {
        try {
            const start = new Date(data.scheduled_start);
            const end = new Date(data.scheduled_end);

            if (
                Number.isNaN(start.getTime()) ||
                Number.isNaN(end.getTime())
            ) {
                setError("scheduled_start", {
                    type: "validate",
                    message: "Enter a valid appointment start time.",
                });
                return;
            }

            if (end <= start) {
                setError("scheduled_end", {
                    type: "validate",
                    message: "End time must be after start time.",
                });
                return;
            }

            await createAppointment.mutateAsync({
                ...data,
                scheduled_start: toISOStringFromLocal(data.scheduled_start),
                scheduled_end: toISOStringFromLocal(data.scheduled_end),
            });

            reset();
            setOpen(false);
        } catch {
            // Mutation errors are shown in the form.
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger>
                {trigger ?? (
                    <Button className="gap-2 shadow-sm">
                        <Plus className="size-4" />
                        New appointment
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent
                className="max-h-[92dvh] overflow-y-auto p-0 sm:max-w-2xl"
            >
                {/* Dialog header */}
                <div className="border-b bg-muted/20 px-5 py-5 sm:px-6">
                    <DialogHeader className="text-left">
                        <div className="flex items-start gap-3">
                            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <CalendarPlusIcon />
                            </div>

                            <div className="min-w-0">
                                <DialogTitle className="text-xl font-bold tracking-tight">
                                    Schedule appointment
                                </DialogTitle>

                                <DialogDescription className="mt-1.5 leading-5">
                                    Select a patient, assign a provider, and
                                    set the appointment details.
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border bg-background px-2.5 py-1 text-xs text-muted-foreground">
                            <CalendarDays className="size-3.5" />
                            {defaultDate || getTodayISO()}
                        </span>

                        <span className="inline-flex items-center gap-1.5 rounded-full border bg-background px-2.5 py-1 text-xs text-muted-foreground">
                            <ShieldCheck className="size-3.5" />
                            Clinical scheduling
                        </span>
                    </div>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <div className="space-y-7 px-5 py-6 sm:px-6">
                        {/* Patient */}
                        <FormSection
                            icon={UserRound}
                            title="Patient details"
                            description="Search for an existing patient record."
                        >
                            <div className="space-y-2">
                                <Label htmlFor="patient-search">
                                    Patient <span className="text-destructive">*</span>
                                </Label>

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
                                            aria-invalid={!!errors.patient_id}
                                            className={cn(
                                                "h-auto min-h-12 w-full justify-between gap-3 rounded-lg px-3 py-2.5 text-left font-normal",
                                                errors.patient_id &&
                                                    "border-destructive",
                                            )}
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                                                    <Search className="size-4 text-muted-foreground" />
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-medium">
                                                        {selectedPatient
                                                            ? `${selectedPatient.first_name} ${selectedPatient.last_name}`
                                                            : patientSearch ||
                                                              "Search patient records"}
                                                    </p>

                                                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                                        {selectedPatient
                                                            ? selectedPatient.patient_number
                                                            : "Search by name or patient number"}
                                                    </p>
                                                </div>
                                            </div>

                                            <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
                                        </Button>
                                    </PopoverTrigger>

                                    <PopoverContent
                                        align="start"
                                        className="w-[--radix-popover-trigger-width] p-0"
                                    >
                                        <Command shouldFilter={false}>
                                            <CommandInput
                                                id="patient-search"
                                                placeholder="Type patient name..."
                                                value={patientSearch}
                                                onValueChange={setPatientSearch}
                                            />

                                            <CommandList className="max-h-64">
                                                {patientsLoading ? (
                                                    <CommandEmpty>
                                                        Searching patient records...
                                                    </CommandEmpty>
                                                ) : patientsError ? (
                                                    <CommandEmpty>
                                                        Couldn't load patients.
                                                        Try searching again.
                                                    </CommandEmpty>
                                                ) : patients.length === 0 ? (
                                                    <CommandEmpty>
                                                        {debouncedSearch
                                                            ? "No matching patients found."
                                                            : "Start typing to search patients."}
                                                    </CommandEmpty>
                                                ) : (
                                                    patients.map((patient) => (
                                                        <CommandItem
                                                            key={patient.id}
                                                            value={String(patient.id)}
                                                            onSelect={() =>
                                                                choosePatient(patient)
                                                            }
                                                            className="cursor-pointer gap-3 px-3 py-3"
                                                        >
                                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                                                                {patient.first_name?.charAt(0)}
                                                                {patient.last_name?.charAt(0)}
                                                            </div>

                                                            <div className="min-w-0 flex-1">
                                                                <p className="truncate text-sm font-medium">
                                                                    {patient.first_name}{" "}
                                                                    {patient.last_name}
                                                                </p>
                                                                <p className="mt-1 truncate text-xs text-muted-foreground">
                                                                    {patient.patient_number}
                                                                </p>
                                                            </div>

                                                            <Check
                                                                className={cn(
                                                                    "size-4 shrink-0",
                                                                    selectedPatientId ===
                                                                        patient.id
                                                                        ? "opacity-100"
                                                                        : "opacity-0",
                                                                )}
                                                            />
                                                        </CommandItem>
                                                    ))
                                                )}
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>

                                <FieldError
                                    message={errors.patient_id?.message}
                                />

                                {selectedPatient && (
                                    <div className="flex items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary/[0.04] p-3">
                                        <div className="flex min-w-0 items-center gap-2">
                                            <Check className="size-4 shrink-0 text-primary" />
                                            <div className="min-w-0">
                                                <p className="text-xs font-medium">
                                                    Patient selected
                                                </p>
                                                <p className="truncate text-xs text-muted-foreground">
                                                    {selectedPatient.patient_number}
                                                </p>
                                            </div>
                                        </div>

                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="shrink-0 gap-1.5"
                                            onClick={() => {
                                                setValue("patient_id", undefined as never, {
                                                    shouldValidate: true,
                                                    shouldDirty: true,
                                                });
                                                setPatientSearch("");
                                                setDebouncedSearch("");
                                            }}
                                        >
                                            <X className="size-3.5" />
                                            Change
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </FormSection>

                        <div className="border-t" />

                        {/* Provider and appointment type */}
                        <FormSection
                            icon={Stethoscope}
                            title="Appointment details"
                            description="Assign a healthcare provider and specify the visit type."
                        >
                            <div className="space-y-2">
                                <Label htmlFor="provider_id">
                                    Healthcare provider{" "}
                                    <span className="text-destructive">*</span>
                                </Label>

                                <select
                                    id="provider_id"
                                    className={inputClass}
                                    disabled={doctorsLoading || doctors.length === 0}
                                    aria-invalid={!!errors.provider_id}
                                    {...register("provider_id", {
                                        valueAsNumber: true,
                                    })}
                                >
                                    <option value="">
                                        {doctorsLoading
                                            ? "Loading providers..."
                                            : doctors.length === 0
                                              ? "No doctors available"
                                              : "Select a doctor"}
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

                                <FieldError
                                    message={errors.provider_id?.message}
                                />

                                {doctorsError && (
                                    <p className="text-xs text-destructive">
                                        Unable to load providers. Try again.
                                    </p>
                                )}

                                {selectedDoctor && (
                                    <p className="text-xs text-muted-foreground">
                                        Assigned to {selectedDoctor.full_name}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="appointment_type">
                                    Appointment type{" "}
                                    <span className="text-destructive">*</span>
                                </Label>

                                <Input
                                    id="appointment_type"
                                    placeholder="e.g. General consultation, follow-up"
                                    className="h-10 rounded-lg"
                                    aria-invalid={!!errors.appointment_type}
                                    {...register("appointment_type")}
                                />

                                <FieldError
                                    message={errors.appointment_type?.message}
                                />
                            </div>
                        </FormSection>

                        <div className="border-t" />

                        {/* Scheduling */}
                        <FormSection
                            icon={Clock3}
                            title="Date and time"
                            description="Set the appointment start and end times."
                        >
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="scheduled_start">
                                        Start date and time{" "}
                                        <span className="text-destructive">*</span>
                                    </Label>

                                    <Input
                                        id="scheduled_start"
                                        type="datetime-local"
                                        className="h-10 rounded-lg"
                                        aria-invalid={!!errors.scheduled_start}
                                        {...register("scheduled_start", {
                                            onChange: () => {
                                                clearErrors("scheduled_end");
                                            },
                                        })}
                                    />

                                    <FieldError
                                        message={errors.scheduled_start?.message}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="scheduled_end">
                                        End date and time{" "}
                                        <span className="text-destructive">*</span>
                                    </Label>

                                    <Input
                                        id="scheduled_end"
                                        type="datetime-local"
                                        className="h-10 rounded-lg"
                                        aria-invalid={!!errors.scheduled_end}
                                        {...register("scheduled_end")}
                                    />

                                    <FieldError
                                        message={errors.scheduled_end?.message}
                                    />
                                </div>
                            </div>

                            {scheduledStart &&
                                scheduledEnd &&
                                new Date(scheduledEnd) >
                                    new Date(scheduledStart) && (
                                    <div className="flex items-center gap-2 rounded-lg border bg-muted/30 px-3 py-2.5 text-xs text-muted-foreground">
                                        <CalendarCheck className="size-4 shrink-0" />
                                        <span>
                                            Duration:{" "}
                                            {Math.round(
                                                (new Date(scheduledEnd).getTime() -
                                                    new Date(scheduledStart).getTime()) /
                                                    60000,
                                            )}{" "}
                                            minutes
                                        </span>
                                    </div>
                                )}
                        </FormSection>

                        <div className="border-t" />

                        {/* Reason */}
                        <FormSection
                            icon={ClipboardList}
                            title="Visit reason"
                            description="Add relevant context for the appointment."
                        >
                            <div className="space-y-2">
                                <Label htmlFor="reason">
                                    Reason for visit{" "}
                                    <span className="text-xs font-normal text-muted-foreground">
                                        (optional)
                                    </span>
                                </Label>

                                <Textarea
                                    id="reason"
                                    placeholder="Briefly describe the reason for the appointment..."
                                    className="min-h-24 resize-y rounded-lg"
                                    {...register("reason")}
                                />
                            </div>
                        </FormSection>

                        {/* API error */}
                        {createAppointment.error && (
                            <div
                                role="alert"
                                className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3.5"
                            >
                                <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />

                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-destructive">
                                        Couldn't schedule appointment
                                    </p>
                                    <p className="mt-1 break-words text-sm text-muted-foreground">
                                        {createAppointment.error.message}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer actions */}
                    <DialogFooter className="sticky bottom-0 flex-col-reverse gap-2 border-t bg-background/95 px-5 py-4 backdrop-blur sm:flex-row sm:px-6">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isPending}
                            onClick={() => handleOpenChange(false)}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={isPending || doctors.length === 0}
                            className="gap-2 sm:min-w-48"
                        >
                            {isPending ? (
                                <>
                                    <LoaderCircle className="size-4 animate-spin" />
                                    Scheduling...
                                </>
                            ) : (
                                <>
                                    <CalendarCheck className="size-4" />
                                    Schedule appointment
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function CalendarPlusIcon() {
    return <CalendarDays className="size-5" />;
}