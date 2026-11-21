import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RecordOption {
    label: string;
    value: string;
    icon?: LucideIcon;
}

interface RecordTabsProps {
    options: RecordOption[];
    activeTab: string;
    onTabChange: (value: string) => void;
}

export default function RecordTabs({
    options,
    activeTab,
    onTabChange,
}: RecordTabsProps) {
    return (
        <nav
            aria-label="Patient record sections"
            className="overflow-x-auto rounded-xl border bg-card"
        >
            <div 
                role="tablist"
                aria-label="Patient record sections"
                className="flex min-w-max items-center gap-1 p-1.5"
            >
                {options.map(({ label, value, icon: Icon }) => {
                    const isActive = activeTab === value;

                    return (
                        <button
                            key={value}
                            type="button"
                            id={`tab-${value}`}
                            role="tab"
                            aria-selected={isActive}
                            aria-controls={`panel-${value}`}
                            tabIndex={isActive ? 0 : -1}
                            onClick={() => onTabChange(value)}
                            className={cn(
                                "inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
                                "text-muted-foreground hover:bg-muted hover:text-foreground",
                                isActive &&
                                    "bg-primary text-primary-foreground shadow-sm hover:bg-primary hover:text-primary-foreground"
                            )}
                        >
                            {Icon && <Icon className="size-4 shrink-0" />}
                            <span>{label}</span>
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}