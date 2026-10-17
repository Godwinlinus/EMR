// features/patients/components/PatientSearchInput.tsx
import { useState, useEffect, useRef } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { usePatientSearch } from "../hooks/queries";
import type { Patient } from "../types"; // alias avoids clashing with the DOM Response until you rename it

interface PatientSearchInputProps {
    onSelect: (patient: Patient) => void;
    placeholder?: string;
    className?: string;
}

export default function PatientSearchInput({
    onSelect,
    placeholder = "Search patients...",
    className,
}: PatientSearchInputProps) {
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const timeout = setTimeout(() => setDebouncedSearch(search.trim()), 300);
        return () => clearTimeout(timeout);
    }, [search]);

    // Close when clicking anywhere outside the component
    useEffect(() => {
        function handleMouseDown(e: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handleMouseDown);
        return () => document.removeEventListener("mousedown", handleMouseDown);
    }, []);

    const { data, isFetching, isError } = usePatientSearch(
        { search: debouncedSearch, limit: 8 },
        { enabled: debouncedSearch.length > 0 },
    );

    const patients = data?.data ?? [];
    const showPanel = open && search.trim().length > 0;
    // Settled = the debounce has caught up AND the fetch is done
    const isSettled = search.trim() === debouncedSearch && !isFetching;

    function handleSelect(patient: Patient) {
        onSelect(patient);
        setSearch("");
        setDebouncedSearch("");
        setOpen(false);
    }

    return (
        <div ref={containerRef} className={cn("relative", className)}>
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
                placeholder={placeholder}
                value={search}
                onChange={(e) => {
                    setSearch(e.target.value);
                    setOpen(true);
                }}
                onFocus={() => setOpen(true)}
                onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
                className="pl-9"
            />

            {showPanel && (
                <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-md border bg-popover p-1 shadow-md">
                    {isError && (
                        <p className="p-3 text-sm text-destructive">Couldn't search patients.</p>
                    )}

                    {!isError && patients.length > 0 && (
                        <ul>
                            {patients.map((patient) => (
                                <li key={patient.id}>
                                    <button
                                        type="button"
                                        onClick={() => handleSelect(patient)}
                                        className="flex w-full flex-col rounded-sm px-3 py-2 text-left text-sm hover:bg-muted"
                                    >
                                        <span className="font-medium">
                                            {patient.first_name} {patient.last_name}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {patient.patient_number}
                                            {patient.phone && ` · ${patient.phone}`}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}

                    {!isError && patients.length === 0 && (
                        <p className="p-3 text-sm text-muted-foreground">
                            {isSettled ? "No patients found." : "Searching..."}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}