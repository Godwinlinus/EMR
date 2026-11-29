import { useState, useEffect, useMemo } from "react";
import { usePatientSearch } from "../hooks/queries";
import { Checkbox } from "@/components/ui/checkbox";

import {
    ArchiveIcon,
    Book,
    Edit,
    Phone,
    UserRound,
} from "lucide-react";

import TableSearch from "@/components/share/TableSearch";
import { FooterPagination } from "@/components/share/PaginatedFooter";
import RefreshButton from "@/components/share/RefreshButton";
import TableStatusBar from "@/components/share/TableStatusBar";
import DataStateHandler from "@/components/share/DataStateHandler";
import TableHeader from "@/components/share/TableHeader";
import { columns } from "../constants/patientsTableColumns";
import ActionDialog from "@/components/share/ActionDialog";
import { PAGE_SIZE } from "@/constants/pageSize";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";

export default function PatientListTable() {
    
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [includeArchived, setIncludeArchived] = useState(false);
    const [page, setPage] = useState(1);

    const canUpdate = useHasAccess({
        permissions: [PERMISSIONS.PATIENTS_UPDATE]
    });
    const canArchive =  useHasAccess({
        permissions: [PERMISSIONS.PATIENTS_ARCHIVE]
    });
    const canCreateAppointment =  useHasAccess({
        permissions: [PERMISSIONS.APPOINTMENTS_CREATE]
    });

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
        limit: PAGE_SIZE,
        include_archived: includeArchived,
    });

    const patients = patientsPage?.data ?? [];
    const totalPages = patientsPage?.meta?.total_pages ?? 1;
    const totalPatients = patientsPage?.meta.total ?? 0;
    
    const activeCount = useMemo(
        () => patients.filter((p) => p.status !== "archived").length,
        [patients]
    );

    const formatGender = (gender: string) => {
        if (!gender) return "Not recorded";

        return gender.charAt(0).toUpperCase() +
            gender.slice(1).toLowerCase();
    };

    return (
        <div className="space-y-4">
            {/* Patient table */}
            <section className="overflow-hidden rounded-xl border bg-card">
                {/* Search and controls */}
                <div className="flex flex-col gap-4 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
                    <TableSearch
                        value={search}
                        onChange={setSearch}
                        onSearch={setDebouncedSearch}
                        placeholder="Search name, patient number, or phone..."
                        debounceMs={300}
                        className="lg:max-w-md"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">

                        {/* filter: archive */}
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

                        <RefreshButton
                            title="Refresh patients"
                            ariaLabel="Refresh patients"
                            isFetching={isFetching}
                            onClick={() => void refetch()}
                        />
                    </div>
                </div>

                {/* Table statuBar */}
                <TableStatusBar
                    isLoading={isLoading}
                    count={patients.length}
                    entity="Patients"
                    maxRecords={PAGE_SIZE}
                />
                
                {/* Error state */}
                <DataStateHandler
                    isLoading={isLoading}
                    isError={isError}
                    isFetching={isFetching}
                    isEmpty={patients.length === 0}
                    errorMessage="Couldn't load patients"
                    emptyMessage="No patients yet."
                    filteredEmptyMessage="No patient match your filters."
                    onRetry={() => void refetch()}
                />
                
                {!isLoading && !isError && patients.length > 0 && (
                    <>
                        {/* Desktop table */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-sm">

                                {/* table header */}
                                <TableHeader columns={columns}/>

                                {/* table body */}
                                <tbody className="divide-y">
                                    {patients.map((patient) => {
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
                                                <td className="px-5 py-4 sm:px-5">
                                                    <div className="flex items-center gap-3 text-left">
                                                        <div
                                                            className={`flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary ${
                                                                isArchived
                                                                    ? "bg-muted text-muted-foreground"
                                                                    : "bg-primary/10 text-primary"
                                                            }`}
                                                        >
                                                            <UserRound className="size-4" />
                                                        </div>

                                                        <p className="max-w-[230px] truncate font-medium text-foreground transition-colors group-hover:text-primary">
                                                            {fullName || `Patient #${patient.id}`}
                                                        </p>
                                                    </div>
                                                </td>

                                                {/* Patient number */}
                                                <td className="px-4 py-4 text-muted-foreground sm:px-5">
                                                    {patient.patient_number || "—"}
                                                </td>

                                                {/* Gender */}
                                                <td className="px-4 py-4 text-muted-foreground">
                                                    {formatGender(patient.gender)}
                                                </td>

                                                {/* Phone */}
                                                <td className="px-4 py-4 sm:px-5">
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
                                                <td className="px-4 py-4 sm:px-5">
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
                                                <td className="px-4 py-4 sm:px-5">
                                                    <ActionDialog 
                                                        title={fullName}
                                                        description="Select an action to proceed"
                                                        actionCards={[
                                                            {
                                                                content: "Book appointment",
                                                                hidden: !canCreateAppointment && isArchived,
                                                                onClick: () => {},
                                                                icon: <Book />,
                                                            },
                                                            {
                                                                content: "Edit record",
                                                                hidden: !canUpdate && isArchived,
                                                                to: "",
                                                                icon: <Edit />,
                                                            },
                                                            {
                                                                content: "Archive",
                                                                hidden: !canArchive && isArchived,
                                                                to:"",
                                                                icon: <ArchiveIcon />,
                                                            },
                                                        ]}
                                                />
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile cards (sibling of the desktop wrapper, so they actually show) */}
                        <div className="divide-y md:hidden">

                        </div>
                    </>
                    
                )}      

                {/* Footer */}
                <FooterPagination 
                    count={activeCount}
                    total={totalPatients}
                    page={page}
                    totalPages={totalPages}
                    isFetching={isFetching}
                    itemLabel="Patient records · Demographic information"
                    onPageChange={setPage}
                />
            </section>
        </div>
    );
}