import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Bed, RefreshCw, ArrowRightLeft, LogOut, CircleAlert } from "lucide-react";

import { useAdmissions, useBeds } from "../hooks/queries";
import { usePatientsByIds } from "@/features/patients/hooks/queries";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";
import { CreateAdmissionDialog } from "./CreateAdmissionDialog";
import PageHeader from "@/components/share/PageHeader";
import { SummaryCard } from "@/components/share/SummaryCard";
import { FooterPagination } from "@/components/share/PaginatedFooter";
import { getAdmissionSummaryStats } from "../constants/summaryStats";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { AdmissionStatus } from "../types";

const PAGE_SIZE = 20;

const STATUS_STYLES: Record<AdmissionStatus, string> = {
    admitted: "bg-blue-100 text-blue-700",
    discharged: "bg-gray-100 text-gray-600",
};

export default function AdmissionsListPage() {
    const navigate = useNavigate();

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [page, setPage] = useState(1);

    useEffect(() => {
        const timeout = setTimeout(
            () => setDebouncedSearch(search.trim().toLowerCase()),
            300,
        );
        return () => clearTimeout(timeout);
    }, [search]);

    const { data: admissions, isLoading, isError, refetch, isFetching } =
        useAdmissions({ page, limit: PAGE_SIZE });

    // Totals come from the server, not from the rows on this page
    const { data: admittedPage } = useAdmissions({ status: "admitted", limit: 1 });
    const { data: dischargedPage } = useAdmissions({ status: "discharged", limit: 1 });

    const { data: beds } = useBeds();

    const canCreate = useHasAccess({ permissions: [PERMISSIONS.ADMISSIONS_CREATE] });
    const canUpdate = useHasAccess({ permissions: [PERMISSIONS.ADMISSIONS_UPDATE] });
    const canDischarge = useHasAccess({ permissions: [PERMISSIONS.ADMISSIONS_DISCHARGE] });

    const listOfAdmissions = useMemo(() => admissions?.data ?? [], [admissions]);
    const totalPages = admissions?.meta?.total_pages ?? 1;
    const totalAdmissions = admissions?.meta?.total ?? 0;

    const { lookup: patientLookup } = usePatientsByIds(
        listOfAdmissions.map((a) => a.patient_id),
    );

    const bedLookup = useMemo(() => {
        const map = new Map<number, string>();
        beds?.forEach((bed) => map.set(bed.id, `${bed.ward_name} · ${bed.bed_number}`));
        return map;
    }, [beds]);

    // Client-side search: only covers the rows on the current page
    const rows = useMemo(() => {
        if (!debouncedSearch) return listOfAdmissions;
        return listOfAdmissions.filter((a) => {
            const name = patientLookup.get(a.patient_id)?.name ?? "";
            const bed = bedLookup.get(a.bed_id) ?? "";
            return [name, bed, String(a.patient_id)].some((value) =>
                value.toLowerCase().includes(debouncedSearch),
            );
        });
    }, [listOfAdmissions, debouncedSearch, patientLookup, bedLookup]);

    const stats = getAdmissionSummaryStats({
        currentAdmissions: admittedPage?.meta?.total ?? 0,
        discharges: dischargedPage?.meta?.total ?? 0,
    });

    return (
        <div className="min-h-full space-y-6 pb-8">
            <PageHeader
                icon={Bed}
                title="Admissions"
                description="Manage inpatient admissions, bed assignments, transfers and discharges."
                actions={canCreate ? [<CreateAdmissionDialog key="create-admission" />] : []}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {stats.map((stat) => ( 
                    <SummaryCard key={stat.label} {...stat} />
                ))}
            </div>

            <div className="overflow-hidden rounded-xl border bg-card">
                <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative w-full sm:max-w-sm">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Search patient, ID or bed..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            className="pl-9"
                        />
                    </div>
                </div>

                {isLoading && (
                    <div className="space-y-2 p-4">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <Skeleton key={i} className="h-14 rounded-lg" />
                        ))}
                    </div>
                )}

                {!isLoading && isError && (
                    <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
                        <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                            <CircleAlert className="size-6" />
                        </div>
                        <p className="font-semibold">Couldn't load admissions</p>
                        <Button
                            variant="outline"
                            className="gap-2"
                            disabled={isFetching}
                            onClick={() => void refetch()}
                        >
                            <RefreshCw className={cn("size-4", isFetching && "animate-spin")} />
                            Try again
                        </Button>
                    </div>
                )}

                {!isLoading && !isError && rows.length === 0 && (
                    <p className="px-5 py-12 text-center text-sm text-muted-foreground">
                        {debouncedSearch ? "No admissions match your search." : "No admissions yet."}
                    </p>
                )}

                {!isLoading && !isError && rows.length > 0 && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/40 text-left text-xs text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Patient</th>
                                    <th className="px-4 py-3 font-medium">Bed</th>
                                    <th className="px-4 py-3 font-medium">Admitted</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {rows.map((admission) => (
                                    <tr
                                        key={admission.id}
                                        className="cursor-pointer hover:bg-muted/30"
                                        onClick={() => navigate(`/admissions/${admission.id}`)}
                                    >
                                        <td className="px-4 py-3 font-medium">
                                            {patientLookup.get(admission.patient_id)?.name ??
                                                `Patient #${admission.patient_id}`}
                                        </td>
                                        <td className="px-4 py-3">
                                            {bedLookup.get(admission.bed_id) ?? `Bed #${admission.bed_id}`}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {new Date(admission.admitted_at).toLocaleDateString([], {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={cn(
                                                    "rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                                                    STATUS_STYLES[admission.status],
                                                )}
                                            >
                                                {admission.status}
                                            </span>
                                        </td>
                                        <td
                                            className="px-4 py-3 text-right"
                                            onClick={(event) => event.stopPropagation()}
                                        >
                                            {admission.status === "admitted" && canUpdate && (
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label="Transfer patient"
                                                    onClick={() => navigate(`/admissions/${admission.id}/transfer`)}
                                                >
                                                    <ArrowRightLeft className="size-4" />
                                                </Button>
                                            )}
                                            {admission.status === "admitted" && canDischarge && (
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label="Discharge patient"
                                                    onClick={() => navigate(`/admissions/${admission.id}/discharge`)}
                                                >
                                                    <LogOut className="size-4" />
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <FooterPagination
                    count={rows.length}
                    total={totalAdmissions}
                    page={page}
                    totalPages={totalPages}
                    isFetching={isFetching}
                    itemLabel="Admission records · Patient information"
                    onPageChange={setPage}
                />
            </div>
        </div>
    );
}