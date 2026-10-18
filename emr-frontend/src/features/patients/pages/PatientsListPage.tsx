import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { usePatientSearch } from "../hooks/queries";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";

import {
    Plus,
    Search,
    Pencil,
    Users,
    RefreshCw,
    Phone,
    ChevronRight,
    X,
    Archive,
    UserRoundPlus,
} from "lucide-react";

import { ArchivePatientDialog } from "./ArchivePatientDialog";

export default function PatientsListPage() {
    const navigate = useNavigate();

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [includeArchived, setIncludeArchived] = useState(false);

    useEffect(() => {
        const timeout = setTimeout(
            () => setDebouncedSearch(search.trim()),
            300
        );

        return () => clearTimeout(timeout);
    }, [search]);

    const {
        data: patientsPage,
        isLoading,
        isError,
        isFetching,
        refetch,
    } = usePatientSearch({
        search: debouncedSearch,
        limit: 20,
        include_archived: includeArchived,
    });

    const canCreate = useHasAccess({
        permissions: [PERMISSIONS.PATIENTS_CREATE],
    });

    const canArchive = useHasAccess({
        permissions: [PERMISSIONS.PATIENTS_ARCHIVE],
    });

    const patients = patientsPage?.data ?? [];

    const activeCount = useMemo(
        () => patients.filter((p) => p.status !== "archived").length,
        [patients]
    );

    const archivedCount = useMemo(
        () => patients.filter((p) => p.status === "archived").length,
        [patients]
    );

    const formatGender = (gender: string) => {
        if (!gender) return "Not recorded";

        return gender.charAt(0).toUpperCase() +
            gender.slice(1).toLowerCase();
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
                            Patients
                        </span>
                    </div>

                    <h1 className="mt-2 text-2xl font-semibold tracking-tight">
                        Patients
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Search patient records and manage demographic
                        information.
                    </p>
                </div>

                {canCreate && (
                    <Button
                        onClick={() => navigate("/patients/new")}
                        className="gap-2 shadow-sm"
                    >
                        <Plus className="h-4 w-4" />
                        Add patient
                    </Button>
                )}
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border bg-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Active patients in results
                            </p>

                            <p className="mt-2 text-2xl font-semibold tabular-nums">
                                {isLoading ? "—" : activeCount}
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
                                Archived patients in results
                            </p>

                            <p className="mt-2 text-2xl font-semibold tabular-nums">
                                {isLoading ? "—" : archivedCount}
                            </p>
                        </div>

                        <div className="rounded-lg bg-muted p-3 text-muted-foreground">
                            <Archive className="h-5 w-5" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Patient table */}
            <div className="overflow-hidden rounded-xl border bg-card">
                {/* Search and controls */}
                <div className="flex flex-col gap-4 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="relative w-full lg:max-w-md">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                        <Input
                            placeholder="Search name, patient number, or phone..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            className="h-10 pl-9 pr-9"
                        />

                        {search && (
                            <button
                                type="button"
                                aria-label="Clear search"
                                onClick={() => setSearch("")}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                        <label
                            htmlFor="include-archived"
                            className="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2"
                        >
                            <Checkbox
                                id="include-archived"
                                checked={includeArchived}
                                onCheckedChange={(checked) =>
                                    setIncludeArchived(checked === true)
                                }
                            />

                            <span className="text-sm">
                                Include archived
                            </span>
                        </label>

                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => void refetch()}
                            disabled={isFetching}
                            title="Refresh patients"
                            aria-label="Refresh patients"
                        >
                            <RefreshCw
                                className={`h-4 w-4 ${
                                    isFetching ? "animate-spin" : ""
                                }`}
                            />
                        </Button>
                    </div>
                </div>

                {/* Result count */}
                <div className="flex items-center justify-between border-b px-4 py-3">
                    <p className="text-sm text-muted-foreground">
                        {isLoading
                            ? "Loading patient records..."
                            : `${patients.length} patient${
                                  patients.length === 1 ? "" : "s"
                              } displayed`}
                    </p>

                    <span className="hidden text-xs text-muted-foreground sm:inline">
                        Maximum 20 records per request
                    </span>
                </div>

                {/* Error state */}
                {isError ? (
                    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
                        <div className="rounded-full bg-destructive/10 p-3 text-destructive">
                            <RefreshCw className="h-5 w-5" />
                        </div>

                        <p className="mt-4 font-medium">
                            Unable to load patients
                        </p>

                        <p className="mt-1 text-sm text-muted-foreground">
                            An error occurred while retrieving patient
                            records.
                        </p>

                        <Button
                            variant="outline"
                            size="sm"
                            className="mt-4"
                            onClick={() => void refetch()}
                        >
                            Try again
                        </Button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-sm">
                            <thead>
                                <tr className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                                    <th className="px-5 py-3 font-medium">
                                        Patient
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Patient number
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Gender
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Phone number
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
                                    Array.from({ length: 7 }).map(
                                        (_, rowIndex) => (
                                            <tr key={rowIndex}>
                                                {Array.from({
                                                    length: 6,
                                                }).map((__, cellIndex) => (
                                                    <td
                                                        key={cellIndex}
                                                        className="px-4 py-4"
                                                    >
                                                        <Skeleton className="h-5 w-24" />
                                                    </td>
                                                ))}
                                            </tr>
                                        )
                                    )
                                ) : patients.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-16 text-center"
                                        >
                                            <div className="mx-auto flex max-w-sm flex-col items-center">
                                                <div className="rounded-full bg-muted p-4">
                                                    {search ? (
                                                        <Search className="h-6 w-6 text-muted-foreground" />
                                                    ) : (
                                                        <UserRoundPlus className="h-6 w-6 text-muted-foreground" />
                                                    )}
                                                </div>

                                                <p className="mt-4 font-medium">
                                                    {search
                                                        ? "No matching patients"
                                                        : "No patient records"}
                                                </p>

                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    {search
                                                        ? "Try a different search term."
                                                        : includeArchived
                                                          ? "No patients match the current filters."
                                                          : "Registered patients will appear here."}
                                                </p>

                                                {search && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="mt-4"
                                                        onClick={() =>
                                                            setSearch("")
                                                        }
                                                    >
                                                        Clear search
                                                    </Button>
                                                )}

                                                {!search && canCreate && (
                                                    <Button
                                                        size="sm"
                                                        className="mt-4"
                                                        onClick={() =>
                                                            navigate(
                                                                "/patients/new"
                                                            )
                                                        }
                                                    >
                                                        <Plus className="mr-2 h-4 w-4" />
                                                        Add patient
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    patients.map((patient) => {
                                        const isArchived =
                                            patient.status === "archived";

                                        const fullName = [
                                            patient.first_name,
                                            patient.middle_name,
                                            patient.last_name,
                                        ]
                                            .filter(
                                                (part) =>
                                                    part?.trim()
                                            )
                                            .join(" ");

                                        const initials = [
                                            patient.first_name,
                                            patient.last_name,
                                        ]
                                            .filter(Boolean)
                                            .map((part) => part[0])
                                            .join("")
                                            .toUpperCase();

                                        return (
                                            <tr
                                                key={patient.id}
                                                className={`group transition-colors hover:bg-muted/30 ${
                                                    isArchived
                                                        ? "bg-muted/10"
                                                        : ""
                                                }`}
                                            >
                                                {/* Patient identity */}
                                                <td className="px-5 py-4">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            navigate(
                                                                `/patients/${patient.id}`
                                                            )
                                                        }
                                                        className="flex items-center gap-3 text-left"
                                                    >
                                                        <div
                                                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                                                                isArchived
                                                                    ? "bg-muted text-muted-foreground"
                                                                    : "bg-primary/10 text-primary"
                                                            }`}
                                                        >
                                                            {initials || "PT"}
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="max-w-[230px] truncate font-medium text-foreground transition-colors group-hover:text-primary">
                                                                {fullName || `Patient #${patient.id}`}
                                                            </p>

                                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                                Record ID: {patient.id}
                                                            </p>
                                                        </div>
                                                    </button>
                                                </td>

                                                {/* Patient number */}
                                                <td className="px-4 py-4">
                                                    <span className="font-mono text-xs">
                                                        {patient.patient_number || "—"}
                                                    </span>
                                                </td>

                                                {/* Gender */}
                                                <td className="px-4 py-4 text-muted-foreground">
                                                    {formatGender(patient.gender)}
                                                </td>

                                                {/* Phone */}
                                                <td className="px-4 py-4">
                                                    {patient.phone ? (
                                                        <div className="flex items-center gap-2 whitespace-nowrap text-muted-foreground">
                                                            <Phone className="h-3.5 w-3.5 shrink-0" />
                                                            {patient.phone}
                                                        </div>
                                                    ) : (
                                                        <span className="text-muted-foreground">
                                                            Not provided
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Status */}
                                                <td className="px-4 py-4">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                                                            isArchived
                                                                ? "bg-muted text-muted-foreground ring-1 ring-inset ring-border"
                                                                : "ring-1 ring-inset dark:bg-emerald-950 dark:text-emerald-300"
                                                        }`}
                                                    >
                                                        <span
                                                            className={` ${
                                                                isArchived
                                                                    ? "bg-muted-foreground"
                                                                    : "bg-emerald-500"
                                                            }`}
                                                        />

                                                        {isArchived
                                                            ? "Archived"
                                                            : "Active"}
                                                    </span>
                                                </td>

                                                {/* Actions */}
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8"
                                                            title="View patient"
                                                            aria-label={`View ${fullName}`}
                                                            onClick={() =>
                                                                navigate(
                                                                    `/patients/${patient.id}`
                                                                )
                                                            }
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </Button>

                                                        {canArchive &&
                                                            !isArchived && (
                                                                <ArchivePatientDialog
                                                                    patientId={
                                                                        patient.id
                                                                    }
                                                                    patientName={`${patient.first_name} ${patient.last_name}`}
                                                                />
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

                {/* Footer */}
                {!isLoading && !isError && patients.length > 0 && (
                    <div className="flex flex-col gap-1 border-t bg-muted/20 px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                        <span>
                            Displaying {patients.length} record
                            {patients.length === 1 ? "" : "s"}
                        </span>

                        <span>
                            Patient records · Demographic information
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}