import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { usePatientSearch } from "../hooks/queries";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";

import { Button } from "@/components/ui/button";

import {
    Plus,
    Users2,
} from "lucide-react";

import PageHeader from "@/components/share/PageHeader";
import { getPatientsSummaryStats } from "../constants/summaryStat";
import { SummaryCard } from "@/components/share/SummaryCard";
import PatientListTable from "../components/PatientListTable";
import { PATIENT_PATHS } from "../constants/patientPaths";

export default function PatientsListPage() {
    const navigate = useNavigate();

    const {
        data: patientsPage,
    } = usePatientSearch({
    });

    const canCreate = useHasAccess({
        permissions: [PERMISSIONS.PATIENTS_CREATE],
    });


    const patients = patientsPage?.data ?? [];
    
    const activeCount = useMemo(
        () => patients.filter((p) => p.status !== "archived").length,
        [patients]
    );

    const archivedCount = useMemo(
        () => patients.filter((p) => p.status === "archived").length,
        [patients]
    );

    const stats = getPatientsSummaryStats({
        total: patientsPage?.meta.total,
        active: activeCount,
        archived: archivedCount,
    });

    return (
        <div className="min-h-full space-y-6 pb-8">
            {/* Page heading */}
            <PageHeader
                icon={Users2}
                title="Patients"
                description="Search patient records and manage demographic information"
                actions={canCreate ? [(
                    <Button
                        key="add-patient"
                        onClick={() => navigate("/patients/new")}
                        className="gap-2 shadow-sm"
                    >
                        <Plus className="h-4 w-4" />
                        Add patient
                    </Button>
                )] : undefined}
                prevNavAria="back to dashboard"
                preNavTitle="Back to dashboar"
                prevNavPath={PATIENT_PATHS.patients}
            />

            {/* Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {stats.map((stat) => (
                    <SummaryCard
                        key={stat.label}
                        {...stat}
                    />
                ))}
            </div>

            <PatientListTable />
        </div>
    );
}