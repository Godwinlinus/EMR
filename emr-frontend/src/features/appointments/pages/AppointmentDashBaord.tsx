import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppointments, useAppointmentsCounts } from "../hooks/queries";
import type { AppointmentStatus } from "../types";
import { useUsers } from "@/features/users";
import { usePatientsByIds } from "@/features/patients";
import { SummaryCard } from "../../../components/share/SummaryCard";
import { CreateAppointmentDialog } from "../components/CreateAppointmentDialog";
import {
    CalendarDays,
    ChevronRight,
    CircleAlert,
    Clock3,
    RefreshCw,
    Search,
    SlidersHorizontal,
    Stethoscope,
    UserRound,
    X,
} from "lucide-react";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";
import { inputClass } from "../../../components/share/InputClass";
import { STATUS_LABELS } from "../constants/statusLabels";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "../components/AppointmentStatusBadge";
import PageHeader from "@/components/share/PageHeader";
import { AppointmentSkeleton } from "../components/AppointmentSkeleton";
import { getAppointmentSummaryStats } from "../constants/summaryStats";
import { FooterPagination } from "@/components/share/PaginatedFooter";
import InputDate from "@/components/share/InputDate";
import { toLocalISODate, todayISO, formatTime } from "@/components/share/Fomats";

const PAGE_SIZE = 20;

export default function AppointmentListPage() {
    const navigate = useNavigate();

    // 1. state: everything the user can change
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState<AppointmentStatus | undefined>(
        undefined,
    );
    const [date, setDate] = useState(todayISO());
    const [search, setSearch] = useState("");
    const [providerId, setProviderId] = useState<number | undefined>(
        undefined,
    );

    // 2. data
    const { data, isLoading, isError, refetch, isFetching } = useAppointments({
        status,
        page,
        limit: PAGE_SIZE,
    });

    const appointments = data?.data ?? [];
    const totalPages = data?.meta?.total_pages ?? 1;

    const counts = useAppointmentsCounts();
    const summaryStats = getAppointmentSummaryStats(counts);
    const { lookup: patientLookup } = usePatientsByIds(
        appointments.map((a) => a.patient_id),
    );

    // 3. providers (doctors), to show a name instead of an id
    const { data: providers, isLoading: isLoadingUsers } = useUsers({
        limit: 100,
    });

    const doctors = useMemo(
        () => providers?.data.filter((u) => u.roles?.includes("DOCTOR")) ?? [],
        [providers],
    );

    // 4. permissions
    const canCreate = useHasAccess({
        permissions: [PERMISSIONS.APPOINTMENTS_CREATE],
    });

    // 5. filtering (date, provider and search are applied on the loaded page)
    const visibleAppointments = useMemo(() => {
        const term = search.trim().toLowerCase();

        return appointments.filter((appointment) => {
            if (date) {
                const start = new Date(appointment.scheduled_start);
                if (Number.isNaN(start.getTime())) return false;
                if (toLocalISODate(start) !== date) return false;
            }

            if (providerId && appointment.provider_id !== providerId) {
                return false;
            }

            if (term) {
                const patientName =
                    patientLookup.get(appointment.patient_id)?.name ?? "";
                const haystack = [
                    patientName,
                    String(appointment.patient_id),
                    appointment.appointment_type,
                ]
                    .join(" ")
                    .toLowerCase();

                if (!haystack.includes(term)) return false;
            }

            return true;
        });
    }, [appointments, date, providerId, search, patientLookup]);

    const hasFilters =
        !!status || !!search || !!providerId || date !== todayISO();

    const handleStatusChange = (next: AppointmentStatus | undefined) => {
        setStatus(next);
        setPage(1);
    };

    const clearFilters = () => {
        setStatus(undefined);
        setSearch("");
        setProviderId(undefined);
        setDate(todayISO());
        setPage(1);
    };

    const count = visibleAppointments.length;

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-6 pb-8">
            {/* Header */}
            <PageHeader
                icon={CalendarDays}
                title="Appointments"
                description="Manage schedules, patient visits, and appointment status."
                actions={
                    canCreate
                        ? [
                              <CreateAppointmentDialog
                                  key="create-appointment"
                                  defaultDate={date}
                              />,
                          ]
                        : undefined
                }
            />

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                {summaryStats.map((stat) => (
                    <SummaryCard
                        key={stat.label}
                        {...stat}
                    />
                ))}
            </div>

            {/* Filters */}
            <section className="rounded-2xl border bg-card shadow-sm transition-shadow">
                <div className="flex items-center gap-2 border-b bg-muted/20 px-4 py-3.5 sm:px-5 sm:py-4">
                    <SlidersHorizontal className="size-4 text-muted-foreground" />
                    <h2 className="text-sm font-semibold">Schedule filters</h2>
                </div>

                <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3 xl:grid-cols-[1.3fr_1fr_1fr_auto]">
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
                                className={`${inputClass} h-11 rounded-xl pl-9 transition-shadow focus-visible:ring-2 focus-visible:ring-ring/30`}
                                value={providerId ?? ""}
                                disabled={isLoadingUsers || doctors.length === 0}
                                onChange={(event) =>
                                    setProviderId(
                                        event.target.value
                                            ? Number(event.target.value)
                                            : undefined,
                                    )
                                }
                            >
                                <option value="">
                                    {doctors.length === 0 && !isLoadingUsers
                                        ? "No doctors available"
                                        : "All providers"}
                                </option>

                                {doctors.map((doctor) => (
                                    <option key={doctor.id} value={doctor.id}>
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
                            className={`${inputClass} h-11 rounded-xl transition-shadow focus-visible:ring-2 focus-visible:ring-ring/30`}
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
                            className={`${inputClass} h-11 rounded-xl transition-shadow focus-visible:ring-2 focus-visible:ring-ring/30`}
                            value={status ?? ""}
                            onChange={(event) =>
                                handleStatusChange(
                                    (event.target.value ||
                                        undefined) as AppointmentStatus | undefined,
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

                    <div className="flex items-end sm:col-span-2 lg:col-span-1">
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

            {/* Appointment table */}
            <main className="overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow">
                <div className="flex flex-col gap-4 border-b bg-muted/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
                    <div>
                        <h2 className="font-semibold tracking-tight">
                            Appointment schedule
                        </h2>
                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                            {count} {count === 1 ? "appointment" : "appointments"}
                            {hasFilters ? " matching your filters" : ""}
                        </p>
                    </div>

                    <div className="flex w-full items-center gap-2 sm:max-w-lg">
                        <div className="relative w-full">
                            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search patients or appointment..."
                                aria-label="Search appointments"
                                className={`${inputClass} h-11 rounded-xl pl-9 transition-shadow focus-visible:ring-2 focus-visible:ring-ring/30`}
                            />
                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            aria-label="Refresh appointments"
                            disabled={isFetching}
                            onClick={() => refetch()}
                        >
                            <RefreshCw
                                className={`size-4 ${isFetching ? "animate-spin" : ""}`}
                            />
                        </Button>
                    </div>
                </div>

                {isLoading ? (
                    <AppointmentSkeleton />
                ) : isError ? (
                    <div className="flex flex-col items-center gap-3 px-4 py-12 text-center sm:px-5 sm:py-14">
                        <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                            <CircleAlert className="size-6" />
                        </div>
                        <div>
                            <p className="font-semibold">
                                Couldn't load appointments
                            </p>
                            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                                Something went wrong. Please try again.
                            </p>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            className="gap-2"
                            onClick={() => refetch()}
                        >
                            <RefreshCw className="size-4" />
                            Try again
                        </Button>
                    </div>
                ) : count === 0 ? (
                    <div className="flex flex-col items-center gap-3 px-4 py-12 text-center sm:px-5 sm:py-14">
                        <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                            <CalendarDays className="size-6" />
                        </div>
                        <div>
                            <p className="font-semibold">No appointments found</p>
                            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                                {hasFilters
                                    ? "Try changing or clearing your filters."
                                    : "Nothing is scheduled yet."}
                            </p>
                        </div>
                        {hasFilters && (
                            <Button
                                type="button"
                                variant="outline"
                                className="gap-2"
                                onClick={clearFilters}
                            >
                                <X className="size-4" />
                                Clear filters
                            </Button>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Desktop table */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-sm">
                                <thead className="sticky top-0 bg-muted/70 text-left text-xs uppercase tracking-wide text-muted-foreground backdrop-blur">
                                    <tr>
                                        <th className="whitespace-nowrap px-4 py-3 font-semibold sm:px-5">
                                            Time
                                        </th>
                                        <th className="px-4 py-3 font-semibold sm:px-5">
                                            Patient
                                        </th>
                                        <th className="px-4 py-3 font-semibold sm:px-5">
                                            Appointment type
                                        </th>
                                        <th className="px-4 py-3 font-semibold sm:px-5">
                                            Status
                                        </th>
                                        <th className="px-5 py-3 text-right font-medium">
                                            Action
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y">
                                    {visibleAppointments.map((appointment) => {
                                        const patient = patientLookup.get(
                                            appointment.patient_id,
                                        );

                                        return (
                                            <tr
                                                key={appointment.id}
                                                className="cursor-pointer transition-colors hover:bg-muted/40 focus-within:bg-muted/30"
                                                onClick={() =>
                                                    navigate(
                                                        `/appointments/${appointment.id}`,
                                                    )
                                                }
                                            >
                                                <td className="whitespace-nowrap px-4 py-4 sm:px-5">
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex size-9 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                                                            <Clock3 className="size-4" />
                                                        </div>

                                                        <div>
                                                            <p className="font-semibold tabular-nums">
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

                                                <td className="px-4 py-4 sm:px-5">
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

                                                <td className="px-4 py-4 sm:px-5">
                                                    <span className="font-medium">
                                                        {appointment.appointment_type}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4 sm:px-5">
                                                    <StatusBadge
                                                        status={appointment.status}
                                                    />
                                                </td>

                                                <td className="px-4 py-4 sm:px-5 text-right">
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
                            {visibleAppointments.map((appointment) => {
                                const patient = patientLookup.get(
                                    appointment.patient_id,
                                );

                                return (
                                    <button
                                        key={appointment.id}
                                        type="button"
                                        className="w-full p-4 text-left transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:p-5"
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

                {/* Footer: count + pagination */}
                <FooterPagination
                    count={count}
                    total={counts.total ?? 0}
                    page={page}
                    totalPages={totalPages}
                    isFetching={isFetching}
                    itemLabel="appointments"
                    onPageChange={setPage}
                />
            </main>
        </div>
    );
}