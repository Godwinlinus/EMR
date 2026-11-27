
import { PAGE_SIZE } from "@/constants/pageSize";
import { useLabOrdersByPatients } from "@/features/laboratory/hooks/queries";

import TableStatusBar from "@/components/share/TableStatusBar";
import DataStateHandler from "@/components/share/DataStateHandler";
import TableHeader from "@/components/share/TableHeader";
import ActionDialog from "@/components/share/ActionDialog";

import { columns } from "./LabHistoryTabColumns";
import DateTimeDisplay from "@/components/share/DateTimeDisplay";
import { Badge } from "@/components/ui/badge";
import { getPriorityStyles } from "@/features/laboratory/constants/priorityStyles";
import { cn } from "cn";
import { formatLabel } from "@/components/share/Fomats";
import { getStatusStyles } from "@/features/laboratory/constants/statusStyles";

interface LabHistoryTableProps {
    patientId: number;
}

function OrderActions({
    testName,
    status,
}: {
    testName: string;
    status: string;
}) {
    return (
        <ActionDialog
            title={testName}
            actionCards={[
                {
                    content: "Update status",
                    hidden: status === "completed" || status === "cancelled",
                },
                {
                    content: "Record result",
                    hidden: status === "completed" || status === "cancelled",
                },
                {
                    content: "View result",
                    hidden: status !== "completed",
                },
            ]}
        />
    );
}

export default function LabHistoryTable({ patientId }: LabHistoryTableProps) {
    const {
        data,
        isLoading,
        isError,
        isFetching,
        refetch,
    } = useLabOrdersByPatients(patientId);

    const orders = data?.data ?? [];

    const showOrders = !isLoading && !isError && orders.length > 0;

    return (
        <section className="overflow-hidden rounded-xl border bg-card shadow-sm">

            {/* Table toolbar */}
            <div className="border-b px-4 py-3 sm:px-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-sm font-semibold text-foreground">
                            Laboratory history
                        </h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            Previous laboratory orders and their progress
                        </p>
                    </div>

                    {isFetching && !isLoading && (
                        <span className="text-xs text-muted-foreground">
                            Updating...
                        </span>
                    )}
                </div>
            </div>

            {/* Table status */}
            <TableStatusBar
                isLoading={isLoading}
                count={orders.length}
                entity="orders"
                maxRecords={PAGE_SIZE}
            />

            {/* Loading / Error / Empty states */}
            <DataStateHandler
                isLoading={isLoading}
                isError={isError}
                isFetching={isFetching}
                isEmpty={orders.length === 0}
                emptyMessage="No laboratory history available for this patient."
                onRetry={() => refetch()}
            />

            {showOrders && (
                <>
                    {/* Desktop / Tablet table */}
                    <div className="hidden overflow-x-auto md:block">
                        <table className="w-full min-w-[850px] text-sm">
                            <TableHeader columns={columns} />

                            <tbody className="divide-y divide-border">
                                {orders.map((order) => (
                                    <tr
                                        key={order.id}
                                        className="group transition-colors hover:bg-muted/40"
                                    >
                                        <td className="px-4 py-4 font-medium text-muted-foreground sm:px-5">
                                            #{order.id}
                                        </td>

                                        <td className="px-4 py-4 sm:px-5">
                                            <span className="font-medium text-foreground">
                                                {order.test_name}
                                            </span>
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

                                        <td className="px-4 py-4 sm:px-5">
                                            <DateTimeDisplay date={order.created_at} />
                                        </td>

                                        <td className="px-4 py-4 sm:px-5">
                                            <DateTimeDisplay date={order.updated_at} />
                                        </td>

                                        <td className="px-4 py-4 sm:px-5">
                                            <OrderActions
                                                testName={order.test_name}
                                                status={order.status}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile cards */}
                    <div className="divide-y divide-border md:hidden">
                        {orders.map((order) => (
                            <article
                                key={order.id}
                                className="space-y-4 p-4 transition-colors hover:bg-muted/20"
                            >
                                {/* Order identity */}
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0 space-y-1">
                                        <p className="text-xs font-medium text-muted-foreground">
                                            Order #{order.id}
                                        </p>

                                        <h4 className="break-words text-sm font-semibold text-foreground">
                                            {order.test_name}
                                        </h4>
                                    </div>

                                    <OrderActions
                                        testName={order.test_name}
                                        status={order.status}
                                    />
                                </div>

                                {/* Status and priority */}
                                <div className="flex flex-wrap items-center gap-2">                                  
                                    <Badge
                                        variant="outline"
                                        className={cn(
                                            "font-medium capitalize p-3 text-md",
                                            getPriorityStyles(order.priority)
                                        )}
                                    >
                                        {formatLabel(order.priority)}
                                    </Badge>                        
                                        
                                    <Badge
                                        variant="outline"
                                        className={cn(
                                            "font-medium capitalize p-3 text-md",
                                            getStatusStyles(order.status)
                                        )}
                                    >
                                        {formatLabel(order.status)}
                                    </Badge>
                                </div>

                                {/* Timeline */}
                                <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted/40 p-3">
                                    <div className="min-w-0 space-y-1">
                                        <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                                            Ordered on
                                        </p>
                                        <DateTimeDisplay date={order.created_at} />
                                    </div>

                                    <div className="min-w-0 space-y-1">
                                        <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                                            Last updated
                                        </p>
                                        <DateTimeDisplay date={order.updated_at} />
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}
