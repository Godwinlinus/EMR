import TableSearch from "@/components/share/TableSearch";
import { useMemo, useState } from "react"
import InvoiceFilter, { type InvoiceFilters } from "./InvoiceFilter";
import RefreshButton from "@/components/share/RefreshButton";
import { useListInvoices } from "../hooks/queries";
import { PAGE_SIZE } from "@/constants/pageSize";
import TableStatusBar from "@/components/share/TableStatusBar";
import DataStateHandler from "@/components/share/DataStateHandler";
import { usePatientsByIds } from "@/features/patients";
import TableHeader from "@/components/share/TableHeader";
import { columns } from "../constants/invoiceTableColumns";
import { UserRound } from "lucide-react";
import DateTimeDisplay from "@/components/share/DateTimeDisplay";
import ActionDialog from "@/components/share/ActionDialog";
import { BILLING_PATHS } from "../constants/billingPaths";
import { FooterPagination } from "@/components/share/PaginatedFooter";
import InvoiceStatusStyles from "./InvoiceStatusStyles";

export default function InvoiceTable() {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [filters, setFilters] = useState<InvoiceFilters>({});

    const {
            data,
            isLoading,
            isFetching,
            refetch,
            isError,
        } = useListInvoices({
            search: debouncedSearch,
            page,
            limit: PAGE_SIZE,
            status: filters.status,
        });

        const invoices = data?.data ?? [];
        const totalPages = data?.meta?.total_pages ?? 1;
        const total = data?.meta?.total ?? 0;
    
        const { lookup: patientLookup } = usePatientsByIds(
            invoices.map((invoice) => invoice.patient_id),
        );
    
        const term = search.trim().toLowerCase();
    
        const isFiltering = Boolean(term || filters.status);
    
        const rows = useMemo(() => {
            if (!term) return invoices;
    
            return invoices.filter((invoice) => {
                const patient = patientLookup.get(invoice.patient_id);
    
                return [
                    patient?.name,
                    patient?.id,
                    invoice.total_amount,
                ].some((value) =>
                    value?.toString().toLowerCase().includes(term),
                );
            });
        }, [invoices, patientLookup, term]);

    const handleFiltersChange = (next: InvoiceFilters) => {
            setPage(1);
            setFilters(next);
        };

    const handleSearch = (value: string) => {
        setPage(1);
        setDebouncedSearch(value);
    }

    return (
        <div className="space-y-4">
            <section className="overflow-hidden rounded-xl border bg-card">

                {/* Toolbar */}
                <div className="flex flex-col gap-4 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
                    <TableSearch
                        value={search}
                        onChange={setSearch}
                        onSearch={handleSearch}
                        placeholder="Search patient or invoice..."
                        debounceMs={300}
                        className="lg:max-w-md"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                        <InvoiceFilter
                            value={filters}
                            onChange={handleFiltersChange}
                        />

                        <RefreshButton
                            title="Refresh invoices"
                            ariaLabel="Refresh invoices"
                            isFetching={isFetching}
                            onClick={() => void refetch()}
                        />
                    </div>
                </div>

                {/* Table status */}
                <TableStatusBar
                    isLoading={isLoading}
                    count={rows.length}
                    entity="invoices"
                    maxRecords={PAGE_SIZE}
                />

                {/* Loading and error states */}
                <DataStateHandler
                    isLoading={isLoading}
                    isError={isError}
                    isFetching={isFetching}
                    isEmpty={rows.length === 0}
                    isFiltering={isFiltering}
                    errorMessage="Couldn't load invoices."
                    emptyMessage="No invoices yet."
                    filteredEmptyMessage="No invoices match your filters."
                    onRetry={() => void refetch()}
                />

                {!isLoading && !isError && rows.length > 0 && (
                    <>
                        {/* Desktop table */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-sm">
                                <TableHeader columns={columns} />

                                <tbody className="divide-y">
                                    {rows.map((invoice) => {
                                        const patient = patientLookup.get(
                                            invoice.patient_id,
                                        );

                                        return (
                                            <tr
                                                key={invoice.id}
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
                                                    {invoice.id}
                                                </td>

                                                <td className="px-4 py-4 sm:px-5">
                                                    <DateTimeDisplay
                                                        date={invoice.created_at}
                                                    />
                                                </td>

                                                <td className="px-4 py-4 sm:px-5">
                                                    {invoice.total_amount}
                                                </td>

                                                <td className="px-4 py-4 sm:px-5">
                                                    {invoice.amount_paid}
                                                    <DateTimeDisplay
                                                        date={invoice.updated_at}
                                                    />
                                                </td>

                                                <td className="px-4 py-4 sm:px-5">
                                                    <InvoiceStatusStyles
                                                        status={invoice.status}
                                                    />
                                                </td>

                                                <td className="px-4 py-4 sm:px-5">
                                                    <ActionDialog
                                                        title={invoice.total_amount}
                                                        name={patient?.name}
                                                        actionCards={[
                                                            {
                                                                content: "View invoice",
                                                                to: `${BILLING_PATHS.invoices}/${invoice.id}`,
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
                    </>
                )}

                <FooterPagination
                    count={rows.length}
                    total={total}
                    page={page}
                    totalPages={totalPages}
                    isFetching={isFetching}
                    itemLabel="Invoices"
                    onPageChange={setPage}
                />
            </section>
        </div>
    )
}