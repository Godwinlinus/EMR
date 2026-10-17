// features/appointments/components/CreateAppointmentDialog.tsx
import { useState, useEffect } from "react";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface CreateAppointmentDialogProps {
    trigger?: React.ReactNode;
    defaultDate?: string; // ISO date (YYYY-MM-DD), pre-fills the time fields
}

const inputClass = "h-9 w-full rounded-md border bg-transparent px-3 text-sm";

// <input type="datetime-local"> gives "YYYY-MM-DDTHH:mm" with no timezone,
// which the browser treats as local time. Converting via `new Date(...)`
// interprets it in the user's local timezone, and `.toISOString()` emits
// a full UTC ISO string — matching the format used elsewhere in the app
// (admitted_at, created_at, etc.) for sending to the backend.
function toISOStringFromLocal(localDateTime: string): string {
    return new Date(localDateTime).toISOString();
}

export function CreateAppointmentDialog({ trigger, defaultDate }: CreateAppointmentDialogProps) {
    const [open, setOpen] = useState(false);
    const [patientPopoverOpen, setPatientPopoverOpen] = useState(false);
    const [patientSearch, setPatientSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    useEffect(() => {
        const timeout = setTimeout(() => setDebouncedSearch(patientSearch), 300);
        return () => clearTimeout(timeout);
    }, [patientSearch]);

    const user = useAuthStore((state) => state.user);
    const createAppointment = useCreateAppointment();
    const { data: usersPage } = useUsers({ limit: 100 });
    const { data: patientsPage, isLoading: patientsLoading } = usePatientSearch({
        search: debouncedSearch,
        limit: 10,
    });

    const doctors = usersPage?.data.filter((u) => u.roles?.includes("DOCTOR")) ?? [];
    const patients = patientsPage?.data ?? [];

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        reset,
        formState: { errors },
    } = useForm<CreateInput>({
        resolver: zodResolver(createAppointmentSchema),
        defaultValues: defaultDate
            ? { scheduled_start: `${defaultDate}T09:00`, scheduled_end: `${defaultDate}T09:30` }
            : undefined,
    });

    useEffect(() => {
        if (user && doctors.some((d) => d.id === user.id)) {
            setValue("provider_id", user.id);
        }
    }, [doctors, user, setValue]);

    const selectedPatientId = watch("patient_id");
    const selectedPatient = patients.find((p) => p.id === selectedPatientId);

    const onSubmit = async (data: CreateInput) => {
        try {
            await createAppointment.mutateAsync({
                ...data,
                scheduled_start: toISOStringFromLocal(data.scheduled_start),
                scheduled_end: toISOStringFromLocal(data.scheduled_end),
            });
            reset();
            setOpen(false);
        } catch {
            // createAppointment.error surfaced below
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger>
                {trigger ?? (
                    <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        New Appointment
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Schedule Appointment</DialogTitle>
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
                                        {patients.map((patient) => (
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

                    {/* Provider select */}
                    <div className="space-y-1.5">
                        <Label htmlFor="provider_id">Provider</Label>
                        <select id="provider_id" className={inputClass} {...register("provider_id", { valueAsNumber: true })}>
                            <option value="">Select a doctor...</option>
                            {doctors.map((doctor) => (
                                <option key={doctor.id} value={doctor.id}>{doctor.full_name}</option>
                            ))}
                        </select>
                        {errors.provider_id && (
                            <p className="text-sm text-destructive">Provider is required</p>
                        )}
                    </div>

                    {/* Appointment type */}
                    <div className="space-y-1.5">
                        <Label htmlFor="appointment_type">Appointment Type</Label>
                        <Input
                            id="appointment_type"
                            placeholder="e.g. Consultation, Follow-up"
                            {...register("appointment_type")}
                        />
                        {errors.appointment_type && (
                            <p className="text-sm text-destructive">{errors.appointment_type.message}</p>
                        )}
                    </div>

                    {/* Time range */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="scheduled_start">Start</Label>
                            <Input id="scheduled_start" type="datetime-local" {...register("scheduled_start")} />
                            {errors.scheduled_start && (
                                <p className="text-sm text-destructive">{errors.scheduled_start.message}</p>
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="scheduled_end">End</Label>
                            <Input id="scheduled_end" type="datetime-local" {...register("scheduled_end")} />
                            {errors.scheduled_end && (
                                <p className="text-sm text-destructive">{errors.scheduled_end.message}</p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="reason">Reason (optional)</Label>
                        <Textarea id="reason" {...register("reason")} />
                    </div>

                    {createAppointment.error && (
                        <p className="text-sm text-destructive">{createAppointment.error.message}</p>
                    )}

                    <DialogFooter>
                        <Button type="submit" disabled={createAppointment.isPending}>
                            {createAppointment.isPending ? "Scheduling..." : "Schedule Appointment"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}