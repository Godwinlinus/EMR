import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAppointmentsByProvider } from "../hooks/queries";
import { usePatientsByIds } from "@/features/patients/hooks/queries";
import { useUsers } from "@/features/users/hooks/queries";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";
import { useAuthStore } from "@/lib/auth/authStore";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CreateAppointmentDialog } from "../components/CreateAppointmentDialog";
import type { Status } from "../types";

import {
    CalendarDays,
    CalendarPlus,
    Clock3,
    UsersRound,
    CheckCircle2,
    CircleAlert,
    Stethoscope,
    ChevronRight,
    RefreshCw,
    CalendarCheck,
    UserRound,
    SlidersHorizontal,
    ClipboardList,
    Search,
    X,
} from "lucide-react";

const inputClass =
    "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring";

const STATUS_LABELS: Record<Status, string> = {
    scheduled: "Scheduled",
    checked_in: "Checked in",
    in_progress: "In progress",
    completed: "Completed",
    cancelled: "Cancelled",
    no_show: "No show",
};

const STATUS_STYLES: Record<Status, string> = {
    scheduled:
        "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300",
    checked_in:
        "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300",
    in_progress:
        "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950/50 dark:text-violet-300",
    completed:
        "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
    cancelled:
        "border-gray-200 bg-gray-100 text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300",
    no_show:
        "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300",
};

function todayISO() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatTime(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Time unavailable";

    return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });
}

function formatDate(value: string) {
    if (!value) return "Selected date";

    // Parse the date-only value locally to avoid UTC date shifts.
    const [year, month, day] = value.split("-").map(Number);

    if (!year || !month || !day) return value;

    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString([], {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function StatusBadge({ status }: { status: Status }) {
    return (
        <span
            className={
                "inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium " +
                STATUS_STYLES[status]
            }
        >
            <span
                className={`size-1.5 rounded-full ${
                    status === "scheduled"
                        ? "bg-blue-500"
                        : status === "checked_in"
                          ? "bg-amber-500"
                          : status === "in_progress"
                            ? "bg-violet-500"
                            : status === "completed"
                              ? "bg-emerald-500"
                              : status === "cancelled"
                                ? "bg-gray-500"
                                : "bg-red-500"
                }`}
            />
            {STATUS_LABELS[status]}
        </span>
    );
}

function SummaryCard({
    label,
    value,
    description,
    icon: Icon,
    iconClass,
}: {
    label: string;
    value: number;
    description: string;
    icon: typeof CalendarDays;
    iconClass: string;
}) {
    return (
        <div className="rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-muted-foreground">
                        {label}
                    </p>
                    <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums">
                        {value}
                    </p>
                </div>

                <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
                >
                    <Icon className="size-5" />
                </div>
            </div>

            <p className="mt-3 text-xs text-muted-foreground">{description}</p>
        </div>
    );
}

function AppointmentSkeleton() {
    return (
        <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
                <div
                    key={index}
                    className="flex items-center gap-4 rounded-xl border p-4"
                >
                    <Skeleton className="size-11 shrink-0 rounded-lg" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-36 max-w-full" />
                        <Skeleton className="h-3 w-52 max-w-full" />
                    </div>
                    <Skeleton className="hidden h-6 w-24 rounded-full sm:block" />
                    <Skeleton className="hidden h-8 w-16 sm:block" />
                </div>
            ))}
        </div>
    );
}

export default function AppointmentsListPage() {
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);

    const {
        data: usersPage,
        isLoading: isLoadingUsers,
        isError: isUsersError,
    } = useUsers({ limit: 100 });

    const doctors = useMemo(
        () =>
            usersPage?.data.filter((u) =>
                u.roles?.includes("DOCTOR"),
            ) ?? [],
        [usersPage],
    );

    const [providerId, setProviderId] = useState<number | undefined>(
        undefined,
    );
    const [date, setDate] = useState(todayISO());
    const [statusFilter, setStatusFilter] = useState<Status | "">("");
    const [search, setSearch] = useState("");

    // Prefer the logged-in doctor, otherwise fall back to the first doctor.
    const effectiveProviderId =
        providerId ??
        (doctors.some((doctor) => doctor.id === user?.id)
            ? user?.id
            : doctors[0]?.id);

    const {
        data,
        isLoading,
        isError,
        refetch,
        isFetching,
    } = useAppointmentsByProvider(
        effectiveProviderId ?? 0,
        { date },
        { enabled: !!effectiveProviderId },
    );

    const canCreate = useHasAccess({
        permissions: [PERMISSIONS.APPOINTMENTS_CREATE],
    });

    const allAppointments = data ?? [];

    const patientIds = useMemo(
        () => [...new Set(allAppointments.map((appointment) => appointment.patient_id))],
        [allAppointments],
    );

    const { lookup: patientLookup } = usePatientsByIds(patientIds);

    const appointments = useMemo(() => {
        const query = search.trim().toLowerCase();

        return [...allAppointments]
            .filter(
                (appointment) =>
                    !statusFilter || appointment.status === statusFilter,
            )
            .filter((appointment) => {
                if (!query) return true;

                const patient = patientLookup.get(appointment.patient_id);

                const patientName =
                    patient?.name ??
                    `Patient #${appointment.patient_id}`;

                return (
                    patientName.toLowerCase().includes(query) ||
                    appointment.appointment_type
                        .toLowerCase()
                        .includes(query) ||
                    String(appointment.patient_id).includes(query)
                );
            })
            .sort((a, b) =>
                a.scheduled_start.localeCompare(b.scheduled_start),
            );
    }, [allAppointments, statusFilter, search, patientLookup]);

    const counts = useMemo(
        () => ({
            total: allAppointments.length,
            scheduled: allAppointments.filter(
                (appointment) => appointment.status === "scheduled",
            ).length,
            checkedIn: allAppointments.filter(
                (appointment) => appointment.status === "checked_in",
            ).length,
            completed: allAppointments.filter(
                (appointment) => appointment.status === "completed",
            ).length,
        }),
        [allAppointments],
    );

    const hasFilters = !!statusFilter || !!search;

    const clearFilters = () => {
        setStatusFilter("");
        setSearch("");
    };

    const selectedDoctor = doctors.find(
        (doctor) => doctor.id === effectiveProviderId,
    );

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-6 pb-8">
            {/* Page header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <CalendarDays className="size-6" />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                            Appointments
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage schedules, patient visits, and appointment
                            status.
                        </p>
                    </div>
                </div>

                {canCreate && (
                    <CreateAppointmentDialog defaultDate={date} />
                )}
            </div>

            {/* Selected date and provider */}
            <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <CalendarCheck className="size-5 text-muted-foreground" />
                    </div>

                    <div>
                        <p className="text-sm font-semibold">
                            {formatDate(date)}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {selectedDoctor
                                ? `Schedule for ${selectedDoctor.full_name}`
                                : "Select a provider to view their schedule"}
                        </p>
                    </div>
                </div>

                <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 self-start sm:self-auto"
                    disabled={isFetching || !effectiveProviderId}
                    onClick={() => void refetch()}
                >
                    <RefreshCw
                        className={`size-4 ${isFetching ? "animate-spin" : ""}`}
                    />
                    Refresh
                </Button>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryCard
                    label="Total appointments"
                    value={counts.total}
                    description="All appointments for this schedule"
                    icon={CalendarDays}
                    iconClass="bg-primary/10 text-primary"
                />

                <SummaryCard
                    label="Scheduled"
                    value={counts.scheduled}
                    description="Awaiting the appointment"
                    icon={Clock3}
                    iconClass="bg-blue-500/10 text-blue-600 dark:text-blue-400"
                />

                <SummaryCard
                    label="Checked in"
                    value={counts.checkedIn}
                    description="Patients who have arrived"
                    icon={UsersRound}
                    iconClass="bg-amber-500/10 text-amber-600 dark:text-amber-400"
                />

                <SummaryCard
                    label="Completed"
                    value={counts.completed}
                    description="Visits marked as completed"
                    icon={CheckCircle2}
                    iconClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                />
            </div>

            {/* Filters */}
            <section className="rounded-xl border bg-card shadow-sm">
                <div className="flex items-center gap-2 border-b px-4 py-4 sm:px-5">
                    <SlidersHorizontal className="size-4 text-muted-foreground" />
                    <h2 className="text-sm font-semibold">
                        Schedule filters
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-[1.3fr_1fr_1fr_auto]">
                    <div className="space-y-2">
                        <label
                            htmlFor="appointment-provider"
                            className="text-sm font-medium"
                        >
                            Healthcare provider
                        </label>

                        <div className="relative">
                            <Stethoscope className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                            <select
                                id="appointment-provider"
                                className={`${inputClass} pl-9`}
                                value={effectiveProviderId ?? ""}
                                disabled={isLoadingUsers || doctors.length === 0}
                                onChange={(event) =>
                                    setProviderId(
                                        event.target.value
                                            ? Number(event.target.value)
                                            : undefined,
                                    )
                                }
                            >
                                {doctors.length === 0 && (
                                    <option value="">
                                        No doctors available
                                    </option>
                                )}

                                {doctors.map((doctor) => (
                                    <option
                                        key={doctor.id}
                                        value={doctor.id}
                                    >
                                        {doctor.full_name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label
                            htmlFor="appointment-date"
                            className="text-sm font-medium"
                        >
                            Appointment date
                        </label>

                        <InputDate
                            id="appointment-date"
                            value={date}
                            onChange={setDate}
                            className={inputClass}
                        />
                    </div>

                    <div className="space-y-2">
                        <label
                            htmlFor="appointment-status"
                            className="text-sm font-medium"
                        >
                            Appointment status
                        </label>

                        <select
                            id="appointment-status"
                            className={inputClass}
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(
                                    event.target.value as Status | "",
                                )
                            }
                        >
                            <option value="">All statuses</option>

                            {Object.entries(STATUS_LABELS).map(
                                ([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ),
                            )}
                        </select>
                    </div>

                    <div className="flex items-end">
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full gap-2 xl:w-auto"
                            disabled={!hasFilters}
                            onClick={clearFilters}
                        >
                            <X className="size-4" />
                            Clear filters
                        </Button>
                    </div>
                </div>
            </section>

            {/* Appointment list */}
            <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
                <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div>
                        <h2 className="font-semibold tracking-tight">
                            Appointment schedule
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {appointments.length}{" "}
                            {appointments.length === 1
                                ? "appointment"
                                : "appointments"}
                            {hasFilters ? " matching your filters" : ""}
                        </p>
                    </div>

                    <div className="relative w-full sm:max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search patient or appointment..."
                            aria-label="Search appointments"
                            className={`${inputClass} pl-9`}
                        />
                    </div>
                </div>

                {isLoadingUsers && (
                    <div className="space-y-3 p-5">
                        <Skeleton className="h-5 w-48" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </div>
                )}

                {!isLoadingUsers && isUsersError && (
                    <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
                        <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                            <CircleAlert className="size-6" />
                        </div>

                        <h3 className="font-semibold">
                            Couldn't load providers
                        </h3>

                        <p className="max-w-sm text-sm text-muted-foreground">
                            The provider list could not be loaded. Try
                            refreshing the page.
                        </p>
                    </div>
                )}

                {!isLoadingUsers &&
                    !isUsersError &&
                    doctors.length === 0 && (
                        <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
                            <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                                <Stethoscope className="size-6 text-muted-foreground" />
                            </div>

                            <h3 className="font-semibold">
                                No providers available
                            </h3>

                            <p className="max-w-sm text-sm text-muted-foreground">
                                No users with the DOCTOR role were found.
                                Check the provider accounts and roles.
                            </p>
                        </div>
                    )}

                {!isLoadingUsers &&
                    !isUsersError &&
                    doctors.length > 0 &&
                    isLoading && (
                        <div className="p-4 sm:p-5">
                            <AppointmentSkeleton />
                        </div>
                    )}

                {!isLoadingUsers &&
                    !isUsersError &&
                    doctors.length > 0 &&
                    !isLoading &&
                    isError && (
                        <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
                            <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                                <CircleAlert className="size-6" />
                            </div>

                            <h3 className="font-semibold">
                                Couldn't load appointments
                            </h3>

                            <p className="max-w-sm text-sm text-muted-foreground">
                                Something went wrong while loading this
                                provider's schedule.
                            </p>

                            <Button
                                variant="outline"
                                onClick={() => void refetch()}
                                disabled={isFetching}
                                className="gap-2"
                            >
                                <RefreshCw
                                    className={`size-4 ${
                                        isFetching ? "animate-spin" : ""
                                    }`}
                                />
                                Try again
                            </Button>
                        </div>
                    )}

                {!isLoadingUsers &&
                    !isUsersError &&
                    doctors.length > 0 &&
                    !isLoading &&
                    !isError &&
                    appointments.length === 0 && (
                        <div className="flex flex-col items-center gap-3 px-5 py-14 text-center">
                            <div className="flex size-14 items-center justify-center rounded-2xl bg-muted">
                                {hasFilters ? (
                                    <Search className="size-6 text-muted-foreground" />
                                ) : (
                                    <CalendarPlus className="size-6 text-muted-foreground" />
                                )}
                            </div>

                            <h3 className="font-semibold">
                                {hasFilters
                                    ? "No matching appointments"
                                    : "No appointments scheduled"}
                            </h3>

                            <p className="max-w-sm text-sm leading-6 text-muted-foreground">
                                {hasFilters
                                    ? "Try another search term or clear the filters to see more appointments."
                                    : "There are no appointments for this provider on the selected date."}
                            </p>

                            {hasFilters ? (
                                <Button
                                    variant="outline"
                                    onClick={clearFilters}
                                >
                                    Clear filters
                                </Button>
                            ) : canCreate ? (
                                <CreateAppointmentDialog
                                    defaultDate={date}
                                />
                            ) : null}
                        </div>
                    )}

                {!isLoadingUsers &&
                    !isUsersError &&
                    doctors.length > 0 &&
                    !isLoading &&
                    !isError &&
                    appointments.length > 0 && (
                        <>
                            {/* Desktop table */}
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted/40 text-left text-xs text-muted-foreground">
                                        <tr>
                                            <th className="whitespace-nowrap px-5 py-3 font-medium">
                                                Time
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Patient
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Appointment type
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Status
                                            </th>
                                            <th className="px-5 py-3 text-right font-medium">
                                                Action
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y">
                                        {appointments.map((appointment) => {
                                            const patient = patientLookup.get(
                                                appointment.patient_id,
                                            );

                                            return (
                                                <tr
                                                    key={appointment.id}
                                                    className="cursor-pointer transition-colors hover:bg-muted/30"
                                                    onClick={() =>
                                                        navigate(
                                                            `/appointments/${appointment.id}`,
                                                        )
                                                    }
                                                >
                                                    <td className="whitespace-nowrap px-5 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                                                <Clock3 className="size-4" />
                                                            </div>

                                                            <div>
                                                                <p className="font-medium tabular-nums">
                                                                    {formatTime(
                                                                        appointment.scheduled_start,
                                                                    )}
                                                                </p>
                                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                                    to{" "}
                                                                    {formatTime(
                                                                        appointment.scheduled_end,
                                                                    )}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="px-5 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                                                <UserRound className="size-4" />
                                                            </div>

                                                            <div className="min-w-0">
                                                                <p className="font-medium">
                                                                    {patient?.name ??
                                                                        `Patient #${appointment.patient_id}`}
                                                                </p>
                                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                                    Patient ID:{" "}
                                                                    {appointment.patient_id}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="px-5 py-4">
                                                        <span className="font-medium">
                                                            {appointment.appointment_type}
                                                        </span>
                                                    </td>

                                                    <td className="px-5 py-4">
                                                        <StatusBadge
                                                            status={appointment.status}
                                                        />
                                                    </td>

                                                    <td className="px-5 py-4 text-right">
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            className="gap-1.5"
                                                            onClick={(event) => {
                                                                event.stopPropagation();
                                                                navigate(
                                                                    `/appointments/${appointment.id}`,
                                                                );
                                                            }}
                                                        >
                                                            View
                                                            <ChevronRight className="size-4" />
                                                        </Button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile appointment cards */}
                            <div className="divide-y md:hidden">
                                {appointments.map((appointment) => {
                                    const patient = patientLookup.get(
                                        appointment.patient_id,
                                    );

                                    return (
                                        <button
                                            key={appointment.id}
                                            type="button"
                                            className="w-full p-4 text-left transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                                            onClick={() =>
                                                navigate(
                                                    `/appointments/${appointment.id}`,
                                                )
                                            }
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex min-w-0 items-start gap-3">
                                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                        <UserRound className="size-5" />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="truncate font-semibold">
                                                            {patient?.name ??
                                                                `Patient #${appointment.patient_id}`}
                                                        </p>

                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                            Patient ID:{" "}
                                                            {appointment.patient_id}
                                                        </p>

                                                        <p className="mt-2 text-sm text-muted-foreground">
                                                            {appointment.appointment_type}
                                                        </p>
                                                    </div>
                                                </div>

                                                <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground" />
                                            </div>

                                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                    <Clock3 className="size-4" />
                                                    <span className="tabular-nums">
                                                        {formatTime(
                                                            appointment.scheduled_start,
                                                        )}{" "}
                                                        to{" "}
                                                        {formatTime(
                                                            appointment.scheduled_end,
                                                        )}
                                                    </span>
                                                </div>

                                                <StatusBadge
                                                    status={appointment.status}
                                                />
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </>
                    )}

                <div className="flex items-center justify-between border-t bg-muted/20 px-4 py-3 text-xs text-muted-foreground sm:px-5">
                    <span>
                        {appointments.length} of {counts.total} appointments
                        shown
                    </span>

                    <span className="hidden items-center gap-1.5 sm:flex">
                        <ClipboardList className="size-3.5" />
                        Provider schedule
                    </span>
                </div>
            </section>
        </div>
    );
}

/**
 * Small native date input wrapper.
 * Keeping it native avoids introducing another dependency.
 */
function InputDate({
    id,
    value,
    onChange,
    className,
}: {
    id: string;
    value: string;
    onChange: (value: string) => void;
    className?: string;
}) {
    return (
        <input
            id={id}
            type="date"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className={className}
        />
    );
}