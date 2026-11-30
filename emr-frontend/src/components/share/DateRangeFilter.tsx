import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fromApiDate, lastNDays, thisMonth, toApiDate } from "@/features/reports/utils/date-utils";
import type { ReportRange } from "@/features/reports";

const PRESETS = [
    { label: "Last 7 days", get: () => lastNDays(7) },
    { label: "Last 30 days", get: () => lastNDays(30) },
    { label: "Last 90 days", get: () => lastNDays(90) },
    { label: "This month", get: thisMonth },
];

const fmt = (s: string) =>
    fromApiDate(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

interface Props {
    value: ReportRange;
    onChange: (range: ReportRange) => void;
}

export function DateRangeFilter({ value, onChange }: Props) {
    const [open, setOpen] = useState(false);
    // Local draft so the query doesn't fire until both dates are picked
    const [draft, setDraft] = useState<DateRange | undefined>({
        from: fromApiDate(value.from),
        to: fromApiDate(value.to),
    });

    const handleSelect = (range: DateRange | undefined) => {
        setDraft(range);
        if (range?.from && range?.to) {
        onChange({ from: toApiDate(range.from), to: toApiDate(range.to) });
        setOpen(false);
        }
    };

    const applyPreset = (get: () => ReportRange) => {
        const r = get();
        setDraft({ from: fromApiDate(r.from), to: fromApiDate(r.to) });
        onChange(r);
    };

    return (
        <div className="flex flex-wrap items-center gap-2">
        {PRESETS.map((p) => (
            <Button
            key={p.label}
            variant="outline"
            size="sm"
            onClick={() => applyPreset(p.get)}
            >
            {p.label}
            </Button>
        ))}

        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger>
            <Button variant="outline" size="sm" className="gap-2">
                <CalendarIcon className="h-4 w-4" />
                {fmt(value.from)} – {fmt(value.to)}
            </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
            <Calendar
                mode="range"
                numberOfMonths={2}
                selected={draft}
                onSelect={handleSelect}
                disabled={{ after: new Date() }} // no future dates for reports
                defaultMonth={draft?.from}
            />
            </PopoverContent>
        </Popover>
        </div>
    );
}