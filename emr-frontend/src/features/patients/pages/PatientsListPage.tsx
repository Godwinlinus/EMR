import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { usePatientSearch } from "../hooks/queries";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Pencil } from "lucide-react";

import { ArchivePatientDialog } from "./ArchivePatientDialog";

export default function PatientsListPage() {
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    useEffect(() => {
        const timeout = setTimeout(() => setDebouncedSearch(search), 300);
        return () => clearTimeout(timeout);
    }, [search]);

    const { data: patientsPage, isLoading, isError } = usePatientSearch({
        search: debouncedSearch,
        limit: 20,
    });

    const canCreate = useHasAccess({ permissions: [PERMISSIONS.PATIENTS_CREATE] });
    const canArchive = useHasAccess({ permissions: [PERMISSIONS.PATIENTS_ARCHIVE] });

    const patients = patientsPage?.data ?? [];

    return (
        <div className="space-y-6">
            <h1 className="text-xl font-semibold">Patients</h1>

            <div className="flex items-center gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search by name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9"
                    />
                </div>

                {canCreate && (
                    <Button onClick={() => navigate("/patients/new")}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Patient
                    </Button>
                )}
            </div>

            {isLoading && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <Skeleton key={i} className="h-28 rounded-lg" />
                    ))}
                </div>
            )}

            {isError && (
                <p className="text-sm text-destructive">
                    Couldn't load patients. Try refreshing the page.
                </p>
            )}

            {!isLoading && !isError && patients.length === 0 && (
                <p className="text-sm text-muted-foreground">No patients found.</p>
            )}

            {!isLoading && !isError && patients.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {patients.map((patient) => (
                        <div key={patient.id} className="rounded-lg border p-4 shadow-sm">
                            <div className="mb-2">
                                <p className="font-medium">
                                    {patient.first_name} {patient.middle_name ?? ""} {patient.last_name}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {patient.patient_number}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {patient.gender} · {patient.phone ?? "No phone on file"}
                                </p>
                            </div>

                            <div className="flex items-center gap-2 border-t pt-2">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => navigate(`/patients/${patient.id}`)}
                                >
                                    <Pencil className="h-4 w-4" />
                                </Button>

                                {canArchive && (
                                    <ArchivePatientDialog
                                        patientId={patient.id}
                                        patientName={`${patient.first_name} ${patient.last_name}`}
                                    />
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}