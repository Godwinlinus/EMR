import { formatDate, formatLabel } from "@/components/share/Fomats";
import { Badge } from "@/components/ui/badge";
import { getStatusStyles } from "@/features/laboratory/constants/statusStyles";
import type { OrderResponse } from "@/features/laboratory/types";
import { cn } from "cn";
import { AlertCircle, CalendarDays, ClipboardList, Clock3, FileText, Hash, UserRound } from "lucide-react";
import { DetailItem } from "./DetailItem";
import { getPriorityStyles } from "@/features/laboratory/constants/priorityStyles";

interface Props {
    order: OrderResponse;
}

export default function OrderInformation({ order }: Props) {
    return (
        <section className="overflow-hidden rounded-xl border bg-card shadow-sm">

            {/* header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b px-5 py-4">
                <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <FileText className="size-5" />
                    </div>

                    <div>
                        <h2 className="text-sm font-semibold tracking-tight">
                            Order Information
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Laboratory order details and metadata
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Badge
                        variant="outline"
                        className={cn(
                            "font-medium capitalize p-3 text-md",
                            getStatusStyles(order.status)
                        )}
                    >
                        Status: {formatLabel(order.status)}
                    </Badge>

                    <Badge
                        variant="outline"
                        className={cn(
                            "font-medium capitalize p-3 text-md",
                            getPriorityStyles(order.priority)
                        )}
                    >
                        Priority: {formatLabel(order.priority)} priority
                    </Badge>
                </div>
            </div>

            <div className="space-y-6 p-5">
                {/* Order metadata */}
                <div>
                    <div className="mb-4 flex items-center gap-2">
                        <ClipboardList className="size-4 text-muted-foreground" />
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Order Details
                        </h3>
                    </div>

                    <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
                        <DetailItem
                            label="Order ID"
                            value={`#${order.id}`}
                            icon={Hash}
                        />

                        <DetailItem
                            label="Ordering Provider ID"
                            value={order.provider_id}
                            icon={UserRound}
                        />

                        <DetailItem
                            label="Date Ordered"
                            value={formatDate(order.created_at)}
                            icon={CalendarDays}
                        />

                        <DetailItem
                            label="Last Updated"
                            value={formatDate(order.updated_at)}
                            icon={Clock3}
                        />
                    </div>
                </div>

                {/* Clinical notes */}
                {order.notes && (
                    <div className="border-t pt-5">
                        <div className="mb-3 flex items-center gap-2">
                            <FileText className="size-4 text-muted-foreground" />
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Clinical Notes
                            </h3>
                        </div>

                        <div className="rounded-lg bg-muted/40 p-4">
                            <p className="whitespace-pre-wrap text-sm leading-6 text-foreground">
                                {order.notes}
                            </p>
                        </div>
                    </div>
                )}

                {/* Cancellation reason */}
                {order.cancellation_reason && (
                    <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4">
                        <div className="mb-2 flex items-center gap-2">
                            <AlertCircle className="size-4 text-destructive" />
                            <h3 className="text-sm font-semibold text-destructive">
                                Cancellation Reason
                            </h3>
                        </div>

                        <p className="whitespace-pre-wrap text-sm leading-6 text-foreground">
                            {order.cancellation_reason}
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}