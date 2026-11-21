import { STATUS_LABELS } from "../constants/statusLabels";
import { STATUS_STYLES } from "../constants/statusStyles";
import type { AppointmentStatus } from "../types";

const STATUS_DOT_STYLES: Record<AppointmentStatus, string> = {
    scheduled: "bg-blue-500",
    checked_in: "bg-amber-500",
    in_progress: "bg-violet-500",
    completed: "bg-emerald-500",
    cancelled: "bg-gray-500",
    no_show: "bg-red-500",
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
    return (
        <span
            className={[
                "inline-flex max-w-full items-center gap-1.5 rounded-full border",
                "px-2 py-1 text-[11px] font-semibold leading-none sm:px-2.5 sm:text-xs",
                "whitespace-nowrap transition-colors",
                STATUS_STYLES[status],
            ].join(" ")}
        >
            <span
                aria-hidden="true"
                className={`size-1.5 shrink-0 rounded-full sm:size-2 ${STATUS_DOT_STYLES[status]}`}
            />
            <span className="truncate">{STATUS_LABELS[status]}</span>
        </span>
    );
}
