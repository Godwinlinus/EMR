import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    useAdmissionByStatus,
    useBeds,
    usePatientsByIds,
} from "../hooks/queries";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Search,
    Pencil,
    ArrowRightLeft,
    LogOut,
    BedDouble,
    CalendarDays,
    Users,
    RefreshCw,
    ChevronRight,
} from "lucide-react";
import type { AdmissionStatus } from "../types";
import { CreateAdmissionDialog } from "./CreateAdmissionDialog";

export default function AdmissionsListPage() {
    const navigate = useNavigate();

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<
        AdmissionStatus | "all"
    >("all");

    const {
        data: admissions,
        isLoading,
        isError,
        refetch,
        isFetching,
    } = useAdmissionByStatus(
        statusFilter === "all" ? undefined : statusFilter
    );

    const { data: beds } = useBeds();

    const patientIds = useMemo(
        () => [...new Set(admissions?.map((a) => a.patient_id) ?? [])],
        [admissions]
    );

    const {
        lookup: patientLookup,
        isLoading: patientsLoading,
    } = usePatientsByIds(patientIds);

    const bedLookup = useMemo(() => {
        const map = new Map<number, string>();

        beds?.forEach((bed) => {
            map.set(
                bed.id,
                `${bed.ward_name} · ${bed.bed_number}`
            );
        });

        return map;
    }, [beds]);

    const canCreate = useHasAccess({
        permissions: [PERMISSIONS.ADMISSIONS_CREATE],
    });

    const canUpdate = useHasAccess({
        permissions: [PERMISSIONS.ADMISSIONS_UPDATE],
    });

    const canDischarge = useHasAccess({
        permissions: [PERMISSIONS.ADMISSIONS_DISCHARGE],
    });

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase();

        return (admissions ?? []).filter((admission) => {
            if (!query) return true;

            const patient = patientLookup.get(admission.patient_id);
            const patientName = patient?.name ?? "";

            const bedName =
                bedLookup.get(admission.bed_id) ?? "";

            return (
                patientName.toLowerCase().includes(query) ||
                String(admission.patient_id).includes(query) ||
                String(admission.id).includes(query) ||
                bedName.toLowerCase().includes(query)
            );
        });
    }, [admissions, search, patientLookup, bedLookup]);

    const activeCount = (admissions ?? []).filter(
        (admission) => admission.status === "admitted"
    ).length;

    const formatDate = (date: string) => {
        const parsed = new Date(date);

        if (Number.isNaN(parsed.getTime())) return "—";

        return parsed.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const statusStyles: Record<string, string> = {
        admitted:
            "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950 dark:text-emerald-300",
        discharged:
            "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300",
        transferred:
            "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20 dark:bg-blue-950 dark:text-blue-300",
    };

    return (
        <div className="min-h-full space-y-6 pb-8">
            {/* Page heading */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>Hospital management</span>
                        <ChevronRight className="h-4 w-4" />
                        <span className="text-foreground">
                            Admissions
                        </span>
                    </div>

                    <h1 className="mt-2 text-2xl font-semibold tracking-tight">
                        Admissions
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Manage inpatient admissions, bed assignments,
                        transfers and discharges.
                    </p>
                </div>

                {canCreate && <CreateAdmissionDialog />}
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border bg-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Total admissions
                            </p>
                            <p className="mt-2 text-2xl font-semibold tabular-nums">
                                {isLoading ? "—" : admissions?.length ?? 0}
                            </p>
                        </div>

                        <div className="rounded-lg bg-primary/10 p-3 text-primary">
                            <Users className="h-5 w-5" />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border bg-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Currently admitted
                            </p>
                            <p className="mt-2 text-2xl font-semibold tabular-nums">
                                {isLoading ? "—" : activeCount}
                            </p>
                        </div>

                        <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-600">
                            <BedDouble className="h-5 w-5" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Table container */}
            <div className="overflow-hidden rounded-xl border bg-card">
                {/* Search and filters */}
                <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative w-full sm:max-w-sm">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                        <Input
                            placeholder="Search patient, ID, ward or bed..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            className="pl-9"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-1 rounded-lg border p-1">
                            {(
                                [
                                    ["all", "All"],
                                    ["admitted", "Admitted"],
                                    ["discharged", "Discharged"],
                                ] as const
                            ).map(([value, label]) => (
                                <Button
                                    key={value}
                                    variant={
                                        statusFilter === value
                                            ? "secondary"
                                            : "ghost"
                                    }
                                    size="sm"
                                    onClick={() =>
                                        setStatusFilter(value)
                                    }
                                    className="h-8 px-2.5 text-xs sm:px-3 sm:text-sm"
                                >
                                    {label}
                                </Button>
                            ))}
                        </div>

                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => void refetch()}
                            disabled={isFetching}
                            title="Refresh admissions"
                            aria-label="Refresh admissions"
                        >
                            <RefreshCw
                                className={`h-4 w-4 ${
                                    isFetching ? "animate-spin" : ""
                                }`}
                            />
                        </Button>
                    </div>
                </div>

                {/* Results count */}
                <div className="flex items-center justify-between border-b px-4 py-3">
                    <p className="text-sm text-muted-foreground">
                        {isLoading
                            ? "Loading admissions..."
                            : `Showing ${filtered.length} ${
                                  filtered.length === 1
                                      ? "admission"
                                      : "admissions"
                              }`}
                    </p>

                    {search && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSearch("")}
                            className="h-8 text-xs"
                        >
                            Clear search
                        </Button>
                    )}
                </div>

                {isError ? (
                    <div className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
                        <div className="rounded-full bg-destructive/10 p-3 text-destructive">
                            <RefreshCw className="h-5 w-5" />
                        </div>

                        <div>
                            <p className="font-medium">
                                Unable to load admissions
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Something went wrong while fetching records.
                            </p>
                        </div>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => void refetch()}
                        >
                            Try again
                        </Button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-sm">
                            <thead>
                                <tr className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                                    <th className="px-5 py-3 font-medium">
                                        Patient
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Admission ID
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Ward / Bed
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Date admitted
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Status
                                    </th>
                                    <th className="px-5 py-3 text-right font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {isLoading ? (
                                    Array.from({ length: 6 }).map(
                                        (_, index) => (
                                            <tr key={index}>
                                                {Array.from({
                                                    length: 6,
                                                }).map((__, cell) => (
                                                    <td
                                                        key={cell}
                                                        className="px-4 py-4"
                                                    >
                                                        <Skeleton className="h-5 w-24" />
                                                    </td>
                                                ))}
                                            </tr>
                                        )
                                    )
                                ) : filtered.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-16 text-center"
                                        >
                                            <div className="mx-auto flex max-w-sm flex-col items-center">
                                                <div className="rounded-full bg-muted p-4">
                                                    <Users className="h-6 w-6 text-muted-foreground" />
                                                </div>

                                                <p className="mt-4 font-medium">
                                                    No admissions found
                                                </p>

                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    {search
                                                        ? "Try a different search term or clear your filters."
                                                        : "There are no admissions matching this status."}
                                                </p>

                                                {(search ||
                                                    statusFilter !== "all") && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="mt-4"
                                                        onClick={() => {
                                                            setSearch("");
                                                            setStatusFilter(
                                                                "all"
                                                            );
                                                        }}
                                                    >
                                                        Clear filters
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map((admission) => {
                                        const patient =
                                            patientLookup.get(
                                                admission.patient_id
                                            );

                                        const isAdmitted =
                                            admission.status === "admitted";

                                        return (
                                            <tr
                                                key={admission.id}
                                                className="group transition-colors hover:bg-muted/30"
                                            >
                                                <td className="px-5 py-4">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            navigate(
                                                                `/admissions/${admission.id}`
                                                            )
                                                        }
                                                        className="flex items-center gap-3 text-left"
                                                    >
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                                                            {patient?.name
                                                                ? patient.name
                                                                      .trim()
                                                                      .split(
                                                                          /\s+/
                                                                      )
                                                                      .slice(
                                                                          0,
                                                                          2
                                                                      )
                                                                      .map(
                                                                          (part) =>
                                                                              part[0]
                                                                      )
                                                                      .join("")
                                                                      .toUpperCase()
                                                                : "PT"}
                                                        </div>

                                                        <div>
                                                            <p className="font-medium text-foreground group-hover:text-primary">
                                                                {patient?.name ||
                                                                    (patientsLoading
                                                                        ? "Loading patient..."
                                                                        : `Patient #${admission.patient_id}`)}
                                                            </p>

                                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                                Patient ID:{" "}
                                                                {admission.patient_id}
                                                            </p>
                                                        </div>
                                                    </button>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <span className="font-mono text-xs text-muted-foreground">
                                                        ADM-
                                                        {admission.id}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <BedDouble className="h-4 w-4 shrink-0 text-muted-foreground" />

                                                        <span>
                                                            {bedLookup.get(
                                                                admission.bed_id
                                                            ) ??
                                                                `Bed #${admission.bed_id}`}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <div className="flex items-center gap-2 whitespace-nowrap text-muted-foreground">
                                                        <CalendarDays className="h-4 w-4 shrink-0" />
                                                        {formatDate(
                                                            admission.admitted_at
                                                        )}
                                                    </div>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                                                            statusStyles[
                                                                admission.status
                                                            ] ??
                                                            "bg-muted text-muted-foreground"
                                                        }`}
                                                    >
                                                        <span
                                                            className={`h-1.5 w-1.5 rounded-full ${
                                                                isAdmitted
                                                                    ? "bg-emerald-500"
                                                                    : "bg-current opacity-60"
                                                            }`}
                                                        />
                                                        {admission.status}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8"
                                                            title="View admission"
                                                            aria-label="View admission"
                                                            onClick={() =>
                                                                navigate(
                                                                    `/admissions/${admission.id}`
                                                                )
                                                            }
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </Button>

                                                        {canUpdate &&
                                                            isAdmitted && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-8 w-8"
                                                                    title="Transfer patient"
                                                                    aria-label="Transfer patient"
                                                                    onClick={() =>
                                                                        navigate(
                                                                            `/admissions/${admission.id}/transfer`
                                                                        )
                                                                    }
                                                                >
                                                                    <ArrowRightLeft className="h-4 w-4" />
                                                                </Button>
                                                            )}

                                                        {canDischarge &&
                                                            isAdmitted && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-8 w-8 text-destructive hover:text-destructive"
                                                                    title="Discharge patient"
                                                                    aria-label="Discharge patient"
                                                                    onClick={() =>
                                                                        navigate(
                                                                            `/admissions/${admission.id}/discharge`
                                                                        )
                                                                    }
                                                                >
                                                                    <LogOut className="h-4 w-4" />
                                                                </Button>
                                                            )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Table footer */}
                {!isLoading && !isError && filtered.length > 0 && (
                    <div className="flex flex-col gap-2 border-t bg-muted/20 px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                        <span>
                            {filtered.length} record
                            {filtered.length !== 1 ? "s" : ""} displayed
                        </span>
                        <span>
                            Admission records · Patient information
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}