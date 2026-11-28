import { cn } from "@/lib/utils";
import { inputClass } from "@/components/share/InputClass";
import { STATUS_LABELS } from "../constants/statusLabels";
import type { PrescriptionStatus } from "../schemas/schema";

export type PharmFilters = {
    status?: PrescriptionStatus;

    // todo:
    // priority?: Priority;
    // date?: string; // YYYY-MM-DD
};

type Props = {
    value: PharmFilters;
    onChange: (next: PharmFilters) => void;
};

const fieldClass = cn(
    inputClass,
    "h-11 rounded-xl transition-shadow focus-visible:ring-2 focus-visible:ring-ring/30",
);

export default function PharmFilter({ value, onChange }: Props) {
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
                            status: (e.target.value || undefined) as PrescriptionStatus | undefined,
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