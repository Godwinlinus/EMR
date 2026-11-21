import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    AlertCircle,
    CalendarDays,
    ChevronRight,
    ClipboardList,
    FilePlus2,
    FileText,
    RefreshCw,
    Search,
    SlidersHorizontal,
    Stethoscope,
    X,
} from "lucide-react";

import { useEncountersByPatient } from "../hooks/queries";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";
import { Button } from "@/components/ui/button";
import type { EncounterStatus } from "../schemas/schema";
import EncounterSkeleton from "../components/EncounterSkeleton";
import { inputClass } from "@/components/share/InputClass";
import { STATUS_LABELS } from "../constants/statusLabels";
import { STATUS_STYLES } from "../constants/statusStyles";
import PageHeader from "@/components/share/PageHeader";
import CreateEncounterPage from "../components/CreateEcounterDialog";
import { getEncounterSummaryStats } from "../constants/summaryStats";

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

export default function EncounterListPage() {
    const navigate = useNavigate();
    const { patientId: patientIdParam } = useParams();

    const patientId = Number(patientIdParam);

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

    const summaryStat = getEncounterSummaryStats(counts);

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
 

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-6 pb-8">
            {/* Page heading */}
            <PageHeader
                icon={Stethoscope}
                title="Encounters"
                description="Review clinical visits, track progress, and manage patient encounters."
                actions={
                    canCreate
                        ? [<CreateEncounterPage key="create-encounter" />]
                        : undefined
                }
            />

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                {summaryStat.map((stat) => (
                    <SummaryCard
                        key={stat.label}
                        {...stat}
                        value={stat.value ?? 0}
                    />
                ))}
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
