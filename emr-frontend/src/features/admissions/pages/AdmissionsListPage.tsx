import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmissionByStatus, useBeds, usePatientsByIds } from "../hooks/queries";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Pencil, ArrowRightLeft, LogOut } from "lucide-react";
import type { AdmissionStatus } from "../types";
import { CreateAdmissionDialog } from "./CreateAdmissionDialog";

export default function AdmissionsListPage() {
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [statusFilter] = useState<AdmissionStatus | undefined>(undefined);

    const { data: admissions, isLoading, isError } = useAdmissionByStatus(statusFilter);
    const { data: beds } = useBeds();

    const patientIds = useMemo(() => admissions?.map((a) => a.patient_id) ?? [], [admissions]);
    const { lookup: patientLookup, isLoading: patientsLoading } = usePatientsByIds(patientIds);

    const bedLookup = useMemo(() => {
        const map = new Map<number, string>();
        beds?.forEach((bed) => {
            map.set(bed.id, `${bed.ward_name} — ${bed.bed_number}`);
        });
        return map;
    }, [beds]);

    const canCreate = useHasAccess({ permissions: [PERMISSIONS.ADMISSIONS_CREATE] });
    const canUpdate = useHasAccess({ permissions: [PERMISSIONS.ADMISSIONS_UPDATE] });
    const canDischarge = useHasAccess({ permissions: [PERMISSIONS.ADMISSIONS_DISCHARGE] });

    const filtered = admissions?.filter((admission) => {
        if (!search) return true;
        const patientName = patientLookup.get(admission.patient_id)?.name ?? "";
        return patientName.toLowerCase().includes(search.toLowerCase());
    });

    return (
        <div className="space-y-6">
            <h1 className="text-xl font-semibold">Admissions</h1>

            <div className="flex items-center gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search by patient name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9"
                    />
                </div>

                {canCreate && <CreateAdmissionDialog />}
            </div>

            {isLoading && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <Skeleton key={i} className="h-32 rounded-lg" />
                    ))}
                </div>
            )}

            {isError && (
                <p className="text-sm text-destructive">
                    Couldn't load admissions. Try refreshing the page.
                </p>
            )}

            {!isLoading && !isError && filtered?.length === 0 && (
                <p className="text-sm text-muted-foreground">No admissions found.</p>
            )}

            {!isLoading && !isError && filtered && filtered.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filtered.map((admission) => {
                        const patient = patientLookup.get(admission.patient_id);

                        return (
                            <div key={admission.id} className="rounded-lg border p-4 shadow-sm">
                                <div className="mb-2">
                                    <p className="font-medium">
                                        {patient?.name || (
                                            <span className="text-muted-foreground">
                                                {patientsLoading ? "Loading..." : `Patient #${admission.patient_id}`}
                                            </span>
                                        )}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {bedLookup.get(admission.bed_id) ?? `Bed #${admission.bed_id}`}
                                        {" · "}
                                        {admission.status}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Admitted: {new Date(admission.admitted_at).toLocaleDateString()}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 border-t pt-2">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => navigate(`/admissions/${admission.id}`)}
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </Button>

                                    {canUpdate && admission.status === "admitted" && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => navigate(`/admissions/${admission.id}/transfer`)}
                                        >
                                            <ArrowRightLeft className="h-4 w-4" />
                                        </Button>
                                    )}

                                    {canDischarge && admission.status === "admitted" && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => navigate(`/admissions/${admission.id}/discharge`)}
                                        >
                                            <LogOut className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}