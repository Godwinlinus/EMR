import { cn } from "@/lib/utils";
import { inputClass } from "@/components/share/InputClass";
import { STATUS_LABELS } from "../constants/statusLabels";
import type { OrderStatus } from "../schemas/schema";

export type LabOrderFilters = {
    status?: OrderStatus;

    // todo:
    // priority?: Priority;
    // date?: string; // YYYY-MM-DD
};

type Props = {
    value: LabOrderFilters;
    onChange: (next: LabOrderFilters) => void;
};

const fieldClass = cn(
    inputClass,
    "h-11 rounded-xl transition-shadow focus-visible:ring-2 focus-visible:ring-ring/30",
);

export default function LabOrderFilter({ value, onChange }: Props) {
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
                            status: (e.target.value || undefined) as OrderStatus | undefined,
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