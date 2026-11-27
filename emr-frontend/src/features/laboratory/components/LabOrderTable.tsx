import { useMemo, useState } from "react";
import { useLabOrders } from "../hooks/queries";
import { ChevronRight, UserRound } from "lucide-react";
import { formatLabel, formatTime } from "@/components/share/Fomats";
import { usePatientsByIds } from "@/features/patients/hooks/queries";
import { FooterPagination } from "@/components/share/PaginatedFooter";
import ActionDialog from "@/components/share/ActionDialog";
import LabOrderFilter, { type LabOrderFilters } from "./LabOrderFilter";
import TableSearch from "@/components/share/TableSearch";
import RefreshButton from "@/components/share/RefreshButton";
import TableStatusBar from "@/components/share/TableStatusBar";
import DataStateHandler from "@/components/share/DataStateHandler";
import TableHeader from "@/components/share/TableHeader";
import { columns } from "../constants/labTableColumns";
import { PAGE_SIZE } from "@/constants/pageSize";
import { getLabOrderPath, LAB_PATHS } from "../constants/labPaths";
import DateTimeDisplay from "@/components/share/DateTimeDisplay";
import { Badge } from "@/components/ui/badge";
import { getStatusStyles } from "../constants/statusStyles";
import { cn } from "cn";
import { getPriorityStyles } from "../constants/priorityStyles";

export default function LabOrdersTable() {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [filters, setFilters] = useState<LabOrderFilters>({});

    // Only status is filtered server-side; the rest is done on the current page below.
    const { 
        data, 
        isLoading, 
        isFetching, 
        refetch, 
        isError 
    } = useLabOrders({
        search: debouncedSearch,
        page,
        limit: PAGE_SIZE,
        status: filters.status,
    });

    const orders = useMemo(() => data?.data ?? [], [data]);
    const totalPages = data?.meta?.total_pages ?? 1;
    const total = data?.meta?.total ?? 0;

    const { lookup: patientLookup } = usePatientsByIds(
        orders.map((order) => order.patient_id),
    );

    const term = search.trim().toLowerCase();
    const hasFilters = Boolean(filters.status);
    const isFiltering = Boolean(term) || hasFilters;

    const rows = useMemo(() => {
        return orders.filter((order) => {
            if (!term) return true;

            const patient = patientLookup.get(order.patient_id);
            return [patient?.name, patient?.id, order.test_name, order.test_code].some((v) =>
                v?.toString().toLowerCase().includes(term),
            );
        });
    }, [orders, term, patientLookup]);

    const handleFiltersChange = (next: LabOrderFilters) => {
        // Status is the only server-side filter, so only it needs a page reset
        if (next.status !== filters.status) setPage(1);
        setFilters(next);
    };

    return (
        <div className="space-y-4">
            <section className="overflow-hidden rounded-xl border bg-card">
                {/* Toolbar */}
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
                        {/* filter: status */}
                        <LabOrderFilter value={filters} onChange={handleFiltersChange} />

                        {/* refresh buttom */}
                        <RefreshButton
                            title="Refresh orders"
                            ariaLabel="Refresh orders"
                            isFetching={isFetching}
                            onClick={() => void refetch()}
                        />
                    </div>
                </div>

                {/* Table statuBar */}
                <TableStatusBar
                    isLoading={isLoading}
                    count={orders.length}
                    entity="orders"
                    maxRecords={PAGE_SIZE}
                />

                {/* data state error handler */}
                <DataStateHandler
                    isLoading={isLoading}
                    isError={isError}
                    isFetching={isFetching}
                    isEmpty={rows.length === 0}
                    isFiltering={isFiltering}
                    errorMessage="Couldn't load laboratory orders"
                    emptyMessage="No laboratory orders yet."
                    filteredEmptyMessage="No orders match your filters."
                    onRetry={() => void refetch()}
                />


                {!isLoading && !isError && rows.length > 0 && (
                    <>
                        {/* Desktop table */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-sm">

                                {/* table header */}
                                <TableHeader columns={columns} />

                                {/* table body */}
                                <tbody className="divide-y">
                                    {rows.map((order) => {
                                        const patient = patientLookup.get(order.patient_id);

                                        return (
                                            <tr
                                                key={order.id}
                                                className="transition-colors hover:bg-muted/30"
                                            >   
                                                {/* patient details */}
                                                <td className="px-4 py-4 sm:px-5">
                                                    <div className="flex items-center gap-3 text-left">
                                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                                            <UserRound className="size-4" />
                                                        </div>
                                                        <p className="max-w-[230px] truncate font-medium text-foreground transition-colors group-hover:text-primary">
                                                            {patient?.name}
                                                        </p>
                                                    </div>
                                                </td>

                                                {/* Patient number */}
                                                <td className="px-4 py-4 text-muted-foreground sm:px-5">
                                                    {patient?.id}
                                                </td>

                                                {/* test details */}
                                                <td className="px-4 py-4 sm:px-5">
                                                    <p className="font-medium">{order.test_name}</p>
                                                    {order.test_code && (
                                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                                            {order.test_code}
                                                        </p>
                                                    )}
                                                </td>

                                                <td className="px-4 py-4 sm:px-5">
                                                    <Badge
                                                        variant="outline"
                                                        className={cn(
                                                            "font-medium capitalize p-3 text-md",
                                                            getPriorityStyles(order.priority)
                                                        )}
                                                    >
                                                        {formatLabel(order.priority)}
                                                    </Badge>
                                                </td>

                                                <td className="px-4 py-4 sm:px-5">
                                                    <Badge
                                                        variant="outline"
                                                        className={cn(
                                                            "font-medium capitalize p-3 text-md",
                                                            getStatusStyles(order.status)
                                                        )}
                                                    >
                                                        {formatLabel(order.status)}
                                                    </Badge>
                                                </td>

                                                <td className="whitespace-nowrap px-4 py-4 text-muted-foreground sm:px-5">
                                                    <DateTimeDisplay date={order.created_at} />
                                                </td>

                                                {/* action menu */}
                                                <td className="px-4 py-4 sm:px-5">
                                                    <ActionDialog
                                                        title={order.test_name}
                                                        name={patient?.name}
                                                        actionCards={[
                                                            { 
                                                                content: "View order", 
                                                                to: getLabOrderPath(order.id), 
                                                            },
                                                            {
                                                                content: "View result",
                                                                to: LAB_PATHS.viewOrderResult,
                                                                disabled: order.status !== "completed",
                                                            },
                                                            { 
                                                                content: "Print result", 
                                                                disabled: order.status !=="completed",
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
                            {rows.map((order) => {
                                const patient = patientLookup.get(order.patient_id);

                                return (
                                    <div key={order.id} className="p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold">
                                                    {patient?.name }
                                                </p>
                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                    {order.test_name}
                                                    {order.test_code && ` · ${order.test_code}`}
                                                </p>
                                            </div>
                                            <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground" />
                                        </div>

                                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                            <span className="text-xs text-muted-foreground">
                                                {formatTime(order.created_at)}
                                            </span>
                                            <ActionDialog
                                                title={order.test_name}
                                                description={order.notes}
                                                date={order.created_at}
                                                name={patient?.name}
                                                summaryCards={[order.status, order.priority]}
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
                    itemLabel="Laboratory orders"
                    onPageChange={setPage}
                />
            </section>
        </div>
    );
}
