
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    Activity,
    AlertCircle,
    CalendarDays,
    CheckCircle2,
    ChevronRight,
    ClipboardList,
    FilePlus2,
    FileText,
    RefreshCw,
    Search,
    SlidersHorizontal,
    Stethoscope,
    UserRound,
    X,
    XCircle,
} from "lucide-react";

import { useEncountersByPatient } from "../hooks/queries";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { EncounterStatus } from "../schemas/schema";

const inputClass =
    "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring";

type Encounter = {
    id: number;
    patient_id: number;
    provider_id: number;
    encounter_type: string;
    chief_complaint?: string | null;
    status: EncounterStatus;
    created_at?: string;
    patient_name?: string;
    provider_name?: string;
};

const STATUS_LABELS: Record<EncounterStatus, string> = {
    in_progress: "In progress",
    completed: "Completed",
    cancelled: "Cancelled",
};

const STATUS_STYLES: Record<EncounterStatus, string> = {
    in_progress:
        "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950/50 dark:text-violet-300",
    completed:
        "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
    cancelled:
        "border-gray-200 bg-gray-100 text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

function formatDate(value?: string) {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleDateString("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function StatusBadge({ status }: { status: EncounterStatus }) {
    return (
        <span
            className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[status]}`}
        >
            <span
                className={`size-1.5 rounded-full ${
                    status === "in_progress"
                        ? "bg-violet-500"
                        : status === "completed"
                          ? "bg-emerald-500"
                          : "bg-gray-500"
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
    icon: typeof FileText;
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

            <p className="mt-3 text-xs text-muted-foreground">
                {description}
            </p>
        </div>
    );
}

function EncounterSkeleton() {
    return (
        <div className="space-y-3 p-4 sm:p-5">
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

export default function EncounterListPage() {
    const navigate = useNavigate();
    const { patientId: patientIdParam } = useParams();

    const patientId = Number(patientIdParam);
    const validPatientId =
        Boolean(patientIdParam) &&
        Number.isSafeInteger(patientId) &&
        patientId > 0;

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] =
        useState<EncounterStatus | "">("");
    const [typeFilter, setTypeFilter] = useState("");

    const canView = useHasAccess({
        permissions: [PERMISSIONS.ENCOUNTERS_VIEW],
    });

    const canCreate = useHasAccess({
        permissions: [PERMISSIONS.ENCOUNTERS_CREATE],
    });

    // Assumes the hook accepts patientId and returns Encounter[].
    const {
        data,
        isLoading,
        isError,
        refetch,
        isFetching,
    } = useEncountersByPatient(patientId);

    const allEncounters = (data ?? []) as Encounter[];

    const encounterTypes = useMemo(
        () => [
            ...new Set(
                allEncounters
                    .map((encounter) => encounter.encounter_type)
                    .filter(Boolean),
            ),
        ].sort(),
        [allEncounters],
    );

    const encounters = useMemo(() => {
        const query = search.trim().toLowerCase();

        return [...allEncounters]
            .filter(
                (encounter) =>
                    !statusFilter ||
                    encounter.status === statusFilter,
            )
            .filter(
                (encounter) =>
                    !typeFilter ||
                    encounter.encounter_type === typeFilter,
            )
            .filter((encounter) => {
                if (!query) return true;

                return (
                    String(encounter.id).includes(query) ||
                    String(encounter.patient_id).includes(query) ||
                    String(encounter.provider_id).includes(query) ||
                    (encounter.patient_name ?? "")
                        .toLowerCase()
                        .includes(query) ||
                    (encounter.provider_name ?? "")
                        .toLowerCase()
                        .includes(query) ||
                    encounter.encounter_type
                        .toLowerCase()
                        .includes(query) ||
                    (encounter.chief_complaint ?? "")
                        .toLowerCase()
                        .includes(query)
                );
            })
            .sort((a, b) =>
                (b.created_at ?? "").localeCompare(
                    a.created_at ?? "",
                ),
            );
    }, [allEncounters, statusFilter, typeFilter, search]);

    const counts = useMemo(
        () => ({
            total: allEncounters.length,
            inProgress: allEncounters.filter(
                (encounter) => encounter.status === "in_progress",
            ).length,
            completed: allEncounters.filter(
                (encounter) => encounter.status === "completed",
            ).length,
            cancelled: allEncounters.filter(
                (encounter) => encounter.status === "cancelled",
            ).length,
        }),
        [allEncounters],
    );

    const hasFilters = Boolean(
        statusFilter || typeFilter || search,
    );

    const clearFilters = () => {
        setSearch("");
        setStatusFilter("");
        setTypeFilter("");
    };

    const openEncounter = (id: number) => {
        navigate(`/encounters/${id}`);
    };

    if (!canView) {
        return (
            <div className="flex flex-col items-center px-5 py-16 text-center">
                <AlertCircle className="size-10 text-muted-foreground" />
                <h2 className="mt-4 font-semibold">Access restricted</h2>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                    You do not have permission to view clinical encounters.
                </p>
            </div>
        );
    }

    if (!validPatientId) {
        return (
            <div className="flex flex-col items-center px-5 py-16 text-center">
                <UserRound className="size-10 text-muted-foreground" />
                <h2 className="mt-4 font-semibold">
                    Patient not specified
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                    Open encounters from a valid patient record.
                </p>
                <Button
                    className="mt-4"
                    onClick={() => navigate("/patients")}
                >
                    View patients
                </Button>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-6 pb-8">
            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Stethoscope className="size-6" />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                            Encounters
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Review clinical visits, track progress, and
                            manage patient encounters.
                        </p>
                    </div>
                </div>

                {canCreate && (
                    <Button
                        className="gap-2 self-start sm:self-auto"
                        onClick={() =>
                            navigate(
                                `/patients/${patientId}/encounters/new`,
                            )
                        }
                    >
                        <FilePlus2 className="size-4" />
                        New encounter
                    </Button>
                )}
            </div>

            {/* Patient context */}
            <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <UserRound className="size-5 text-muted-foreground" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold">
                            Patient #{patientId}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Clinical encounter history
                        </p>
                    </div>
                </div>

                <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 self-start sm:self-auto"
                    disabled={isFetching}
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
                    label="Total encounters"
                    value={counts.total}
                    description="All recorded clinical visits"
                    icon={ClipboardList}
                    iconClass="bg-primary/10 text-primary"
                />

                <SummaryCard
                    label="In progress"
                    value={counts.inProgress}
                    description="Clinical care underway"
                    icon={Activity}
                    iconClass="bg-violet-500/10 text-violet-600 dark:text-violet-400"
                />

                <SummaryCard
                    label="Completed"
                    value={counts.completed}
                    description="Visits marked as completed"
                    icon={CheckCircle2}
                    iconClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                />

                <SummaryCard
                    label="Cancelled"
                    value={counts.cancelled}
                    description="Cancelled clinical visits"
                    icon={XCircle}
                    iconClass="bg-muted text-muted-foreground"
                />
            </div>

            {/* Filters */}
            <section className="rounded-xl border bg-card shadow-sm">
                <div className="flex items-center gap-2 border-b px-4 py-4 sm:px-5">
                    <SlidersHorizontal className="size-4 text-muted-foreground" />
                    <h2 className="text-sm font-semibold">
                        Encounter filters
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_auto] sm:p-5">
                    <div className="space-y-2">
                        <label
                            htmlFor="encounter-status"
                            className="text-sm font-medium"
                        >
                            Encounter status
                        </label>

                        <select
                            id="encounter-status"
                            className={inputClass}
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(
                                    event.target.value as
                                        | EncounterStatus
                                        | "",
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

                    <div className="space-y-2">
                        <label
                            htmlFor="encounter-type"
                            className="text-sm font-medium"
                        >
                            Encounter type
                        </label>

                        <select
                            id="encounter-type"
                            className={inputClass}
                            value={typeFilter}
                            onChange={(event) =>
                                setTypeFilter(event.target.value)
                            }
                        >
                            <option value="">All encounter types</option>
                            {encounterTypes.map((type) => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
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

            {/* Encounter list */}
            <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
                <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div>
                        <h2 className="font-semibold tracking-tight">
                            Encounter history
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {encounters.length}{" "}
                            {encounters.length === 1
                                ? "encounter"
                                : "encounters"}
                            {hasFilters ? " matching your filters" : ""}
                        </p>
                    </div>

                    <div className="relative w-full sm:max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="search"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search encounters..."
                            aria-label="Search encounters"
                            className={`${inputClass} pl-9`}
                        />
                    </div>
                </div>

                {isLoading && <EncounterSkeleton />}

                {!isLoading && isError && (
                    <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
                        <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                            <AlertCircle className="size-6" />
                        </div>
                        <h3 className="font-semibold">
                            Couldn't load encounters
                        </h3>
                        <p className="max-w-sm text-sm text-muted-foreground">
                            The encounter records could not be retrieved.
                            Check your connection and try again.
                        </p>
                        <Button
                            variant="outline"
                            onClick={() => void refetch()}
                            disabled={isFetching}
                            className="gap-2"
                        >
                            <RefreshCw
                                className={`size-4 ${isFetching ? "animate-spin" : ""}`}
                            />
                            Try again
                        </Button>
                    </div>
                )}

                {!isLoading &&
                    !isError &&
                    encounters.length === 0 && (
                        <div className="flex flex-col items-center gap-3 px-5 py-14 text-center">
                            <div className="flex size-14 items-center justify-center rounded-2xl bg-muted">
                                {hasFilters ? (
                                    <Search className="size-6 text-muted-foreground" />
                                ) : (
                                    <FilePlus2 className="size-6 text-muted-foreground" />
                                )}
                            </div>
                            <h3 className="font-semibold">
                                {hasFilters
                                    ? "No matching encounters"
                                    : "No encounters recorded"}
                            </h3>
                            <p className="max-w-sm text-sm leading-6 text-muted-foreground">
                                {hasFilters
                                    ? "Try another search term or clear the filters."
                                    : "Clinical visits for this patient will appear here."}
                            </p>

                            {hasFilters ? (
                                <Button
                                    variant="outline"
                                    onClick={clearFilters}
                                >
                                    Clear filters
                                </Button>
                            ) : canCreate ? (
                                <Button
                                    onClick={() =>
                                        navigate(
                                            `/patients/${patientId}/encounters/new`,
                                        )
                                    }
                                    className="gap-2"
                                >
                                    <FilePlus2 className="size-4" />
                                    Create encounter
                                </Button>
                            ) : null}
                        </div>
                    )}

                {!isLoading &&
                    !isError &&
                    encounters.length > 0 && (
                        <>
                            {/*
                              Desktop table
                            */}
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted/40 text-left text-xs text-muted-foreground">
                                        <tr>
                                            <th className="px-5 py-3 font-medium">
                                                Encounter
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Chief complaint
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Provider
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Date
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
                                        {encounters.map((encounter) => (
                                            <tr
                                                key={encounter.id}
                                                className="cursor-pointer transition-colors hover:bg-muted/30"
                                                onClick={() =>
                                                    openEncounter(encounter.id)
                                                }
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                                            <FileText className="size-4" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="font-medium">
                                                                {encounter.encounter_type}
                                                            </p>
                                                            <p className="mt-1 text-xs text-muted-foreground">
                                                                ENC-{encounter.id}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="max-w-xs px-5 py-4">
                                                    <p className="truncate">
                                                        {encounter.chief_complaint ||
                                                            "Not documented"}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className="whitespace-nowrap text-muted-foreground">
                                                        {encounter.provider_name ??
                                                            `Provider #${encounter.provider_id}`}
                                                    </span>
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                                                    {formatDate(
                                                        encounter.created_at,
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <StatusBadge
                                                        status={encounter.status}
                                                    />
                                                </td>

                                                <td className="px-5 py-4 text-right">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="gap-1.5"
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            openEncounter(
                                                                encounter.id,
                                                            );
                                                        }}
                                                    >
                                                        View
                                                        <ChevronRight className="size-4" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/*
                              Mobile encounter cards
                            */}
                            <div className="divide-y md:hidden">
                                {encounters.map((encounter) => (
                                    <button
                                        key={encounter.id}
                                        type="button"
                                        className="w-full p-4 text-left transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                                        onClick={() =>
                                            openEncounter(encounter.id)
                                        }
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 items-start gap-3">
                                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                    <FileText className="size-5" />
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="font-semibold">
                                                        {encounter.encounter_type}
                                                    </p>
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        ENC-{encounter.id}
                                                    </p>
                                                </div>
                                            </div>

                                            <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground" />
                                        </div>

                                        <div className="mt-4">
                                            <p className="text-xs text-muted-foreground">
                                                Chief complaint
                                            </p>
                                            <p className="mt-1 text-sm">
                                                {encounter.chief_complaint ||
                                                    "Not documented"}
                                            </p>
                                        </div>

                                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <CalendarDays className="size-4" />
                                                {formatDate(
                                                    encounter.created_at,
                                                )}
                                            </div>
                                            <StatusBadge
                                                status={encounter.status}
                                            />
                                        </div>

                                        <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                                            <Stethoscope className="size-4" />
                                            {encounter.provider_name ??
                                                `Provider #${encounter.provider_id}`}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </>
                    )}

                <div className="flex items-center justify-between border-t bg-muted/20 px-4 py-3 text-xs text-muted-foreground sm:px-5">
                    <span>
                        {encounters.length} of {counts.total} encounters shown
                    </span>
                    <span className="hidden items-center gap-1.5 sm:flex">
                        <ClipboardList className="size-3.5" />
                        Clinical records
                    </span>
                </div>
            </section>
        </div>
    );
}
