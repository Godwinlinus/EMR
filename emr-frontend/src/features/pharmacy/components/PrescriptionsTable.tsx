import { useMemo, useState } from "react";

import RefreshButton from "@/components/share/RefreshButton";
import TableSearch from "@/components/share/TableSearch";
import TableStatusBar from "@/components/share/TableStatusBar";
import DataStateHandler from "@/components/share/DataStateHandler";
import TableHeader from "@/components/share/TableHeader";
import DateTimeDisplay from "@/components/share/DateTimeDisplay";
import ActionDialog from "@/components/share/ActionDialog";
import { FooterPagination } from "@/components/share/PaginatedFooter";

import { PAGE_SIZE } from "@/constants/pageSize";
import { usePatientsByIds } from "@/features/patients";

import { usePrescriptions } from "../hooks/queries";
import { columns } from "../constants/prescriptionTableColumns";
import PharmFilter, { type PharmFilters } from "./PrescriptionsFilter";

import { PHARM_PATHS } from "../constants/pharmPaths";
import { UserRound } from "lucide-react";
import PrescriptionStatus from "./prescriptionStatusStyles";

export default function PrescriptionsTable() {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [filters, setFilters] = useState<PharmFilters>({});

    const {
        data,
        isLoading,
        isFetching,
        refetch,
        isError,
    } = usePrescriptions({
        search: debouncedSearch,
        page,
        limit: PAGE_SIZE,
        status: filters.status,
    });

    const prescriptions = data?.data ?? [];
    const totalPages = data?.meta?.total_pages ?? 1;
    const total = data?.meta?.total ?? 0;

    const { lookup: patientLookup } = usePatientsByIds(
        prescriptions.map((prescription) => prescription.patient_id),
    );

    const term = search.trim().toLowerCase();

    const isFiltering = Boolean(term || filters.status);

    const rows = useMemo(() => {
        if (!term) return prescriptions;

        return prescriptions.filter((prescription) => {
            const patient = patientLookup.get(prescription.patient_id);

            return [
                patient?.name,
                patient?.id,
                prescription.medication_name,
            ].some((value) =>
                value?.toString().toLowerCase().includes(term),
            );
        });
    }, [prescriptions, patientLookup, term]);

    const handleFiltersChange = (next: PharmFilters) => {
        setPage(1);
        setFilters(next);
    };

    const handleSearch = (value: string) => {
        setPage(1);
        setDebouncedSearch(value);
    };

    return (
        <div className="space-y-4">
            <section className="overflow-hidden rounded-xl border bg-card">

                {/* Toolbar */}
                <div className="flex flex-col gap-4 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
                    <TableSearch
                        value={search}
                        onChange={setSearch}
                        onSearch={handleSearch}
                        placeholder="Search patient or medication..."
                        debounceMs={300}
                        className="lg:max-w-md"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                        <PharmFilter
                            value={filters}
                            onChange={handleFiltersChange}
                        />

                        <RefreshButton
                            title="Refresh prescriptions"
                            ariaLabel="Refresh prescriptions"
                            isFetching={isFetching}
                            onClick={() => void refetch()}
                        />
                    </div>
                </div>

                {/* Table status */}
                <TableStatusBar
                    isLoading={isLoading}
                    count={rows.length}
                    entity="prescriptions"
                    maxRecords={PAGE_SIZE}
                />

                {/* Loading and error states */}
                <DataStateHandler
                    isLoading={isLoading}
                    isError={isError}
                    isFetching={isFetching}
                    isEmpty={rows.length === 0}
                    isFiltering={isFiltering}
                    errorMessage="Couldn't load prescriptions."
                    emptyMessage="No prescriptions yet."
                    filteredEmptyMessage="No prescriptions match your filters."
                    onRetry={() => void refetch()}
                />

                {!isLoading && !isError && rows.length > 0 && (
                    <>
                        {/* Desktop table */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-sm">
                                <TableHeader columns={columns} />

                                <tbody className="divide-y">
                                    {rows.map((prescription) => {
                                        const patient = patientLookup.get(
                                            prescription.patient_id,
                                        );

                                        return (
                                            <tr
                                                key={prescription.id}
                                                className="transition-colors hover:bg-muted/30"
                                            >
                                                <td className="px-4 py-4 sm:px-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                                            <UserRound className="size-4" />
                                                        </div>

                                                        <p className="max-w-[230px] truncate font-medium">
                                                            {patient?.name ?? "Unknown patient"}
                                                        </p>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-4 text-muted-foreground sm:px-5">
                                                    {patient?.id ?? "-"}
                                                </td>

                                                <td className="px-4 py-4 sm:px-5">
                                                    {prescription.medication_name}
                                                </td>

                                                <td className="px-4 py-4 sm:px-5">
                                                    {prescription.dosage}
                                                </td>

                                                <td className="px-4 py-4 sm:px-5">
                                                    {prescription.frequency}
                                                </td>

                                                <td className="px-4 py-4 sm:px-5">
                                                    {prescription.duration}
                                                </td>

                                                <td className="px-4 py-4 sm:px-5">
                                                    {prescription.route}
                                                </td>

                                                <td className="px-4 py-4 sm:px-5">
                                                    <DateTimeDisplay
                                                        date={prescription.created_at}
                                                    />
                                                </td>

                                                <td className="px-4 py-4 sm:px-5">
                                                    <PrescriptionStatus
                                                        status={prescription.status}
                                                    />
                                                </td>

                                                <td className="px-4 py-4 sm:px-5">
                                                    <ActionDialog
                                                        title={prescription.medication_name}
                                                        name={patient?.name}
                                                        actionCards={[
                                                            {
                                                                content: "View prescription",
                                                                to: `${PHARM_PATHS.prescriptions}/${prescription.id}`,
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

                        {/* Mobile cards */}
                        <div className="divide-y md:hidden">
                            {rows.map((prescription) => {
                                const patient = patientLookup.get(
                                    prescription.patient_id,
                                );

                                return (
                                    <div
                                        key={prescription.id}
                                        className="p-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 items-start gap-3">
                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                                    <UserRound className="size-4" />
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold">
                                                        {patient?.name ?? "Unknown patient"}
                                                    </p>

                                                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                                        {prescription.medication_name}
                                                    </p>

                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        {prescription.dosage} · {prescription.frequency}
                                                    </p>
                                                </div>
                                            </div>

                                            <PrescriptionStatus
                                                status={prescription.status}
                                            />
                                        </div>

                                        <div className="mt-3 flex items-center justify-between gap-2">
                                            <span className="text-xs text-muted-foreground">
                                                <DateTimeDisplay
                                                    date={prescription.created_at}
                                                />
                                            </span>

                                            <ActionDialog
                                                title={prescription.medication_name}
                                                description={prescription.instructions}
                                                name={patient?.name}
                                                actionCards={[
                                                    {
                                                        content: "View prescription",
                                                        to: `${PHARM_PATHS.prescriptions}/${prescription.id}`,
                                                    },
                                                ]}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}

                <FooterPagination
                    count={rows.length}
                    total={total}
                    page={page}
                    totalPages={totalPages}
                    isFetching={isFetching}
                    itemLabel="Prescriptions"
                    onPageChange={setPage}
                />
            </section>
        </div>
    );
}