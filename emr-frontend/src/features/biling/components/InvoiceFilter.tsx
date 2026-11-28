import { cn } from "@/lib/utils";
import { inputClass } from "@/components/share/InputClass";
import type { InvoiceStatus } from "../schemas/schema";
import { STATUS_LABELS } from "../constants/statusLabels";

export type InvoiceFilters = {
    status?: InvoiceStatus;

    // todo:
    // priority?: Priority;
    // date?: string; // YYYY-MM-DD
};

type Props = {
    value: InvoiceFilters;
    onChange: (next: InvoiceFilters) => void;
};

const fieldClass = cn(
    inputClass,
    "h-11 rounded-xl transition-shadow focus-visible:ring-2 focus-visible:ring-ring/30",
);

export default function InvoiceFilter({ value, onChange }: Props) {
    const { status } = value;

    return (
        <div>
            {/* status */}
            <div>
                <select
                    id="status-filter"
                    className={fieldClass}
                    value={status ?? ""}
                    onChange={(e) =>
                        onChange({
                            ...value,
                            status: (e.target.value || undefined) as InvoiceStatus | undefined,
                        })
                    }
                >
                    <option value="">All statuses</option>
                    {Object.entries(STATUS_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>
                            {label}
                        </option>
                    ))}
                </select>
            </div>

            {/* priority */}

            {/* todo: yet to be implement on the backend */}

            {/* date */}
            {/* todo: yet to be implement on the backend */}

            {/* clear */}
            {/* todo: */}
        </div>
    );
}