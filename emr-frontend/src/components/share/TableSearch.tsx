import { useEffect } from "react";
import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface TableSearchProps {
    value: string;
    onChange: (value: string) => void;
    onSearch: (value: string) => void;
    placeholder?: string;
    debounceMs?: number;
    className?: string;
    disabled?: boolean;
}

export default function TableSearch({
    value,
    onChange,
    onSearch,
    placeholder = "Search records...",
    debounceMs = 300,
    className,
    disabled = false,
}: TableSearchProps) {
    useEffect(() => {
        const timeout = setTimeout(() => {
            onSearch(value.trim());
        }, debounceMs);

        return () => clearTimeout(timeout);
    }, [value, debounceMs, onSearch]);

    return (
        <div className={cn("relative w-full", className)}>
            <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />

            <Input
                value={value}
                disabled={disabled}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
                className="h-10 pl-9 pr-10"
                aria-label={placeholder}
            />

            {value.length > 0 && (
                <button
                    type="button"
                    aria-label="Clear search"
                    title="Clear search"
                    disabled={disabled}
                    onClick={() => {
                        onChange("");
                        onSearch("");
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
                >
                    <X className="h-4 w-4" />
                </button>
            )}
        </div>
    );
}
