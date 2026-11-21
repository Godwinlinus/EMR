
import { useState } from "react";
import { useParams } from "react-router-dom";

import Breadcrumb from "@/components/share/Breadcrumb";
import PatientIdentityHeader from "@/features/patients/components/PatientIdentityHeader";
import RecordTabs from "@/components/share/RecordNavigation";
import { Button } from "@/components/ui/button";
import { formatDate, formatLabel } from "@/components/share/Fomats";

import {
    getPatientFullName,
    getPatientInitials,
} from "@/features/patients/utils/patientUtils";

import { usePatient } from "@/features/patients";
import { useHasAccess } from "@/hooks/useHasAccess";

import { PERMISSIONS } from "@/constants/permissions";
import { LAB_PATHS } from "../constants/labPaths";
import { labOrderReviewOptions } from "../constants/labTabOptions";
import { getLabOrderActions } from "../constants/orderActions";

import { useLabOrder } from "../hooks/queries";
import LabTabPanels from "../components/LabPanelsConfig";
import { getLabTabs } from "../components/LatTabsArray";
import PatientIdentitySkeleton from "@/features/patients/components/PatientIdentitySkeleton";

export default function LabOrderDetails() {
    const [activeTab, setActiveTab] = useState("overview");

    const { id } = useParams<{ id: string }>();

    // Validate route parameter
    const orderId = Number(id);
    const validOrderId =
        Number.isSafeInteger(orderId) && orderId > 0;

    const {
        data: order,
        isLoading: isOrderLoading,
        isError: isOrderError,
    } = useLabOrder(validOrderId ? orderId : 0);

    // Patient data
    const patientId = order?.patient_id;

    const validPatientId =
        typeof patientId === "number" &&
        Number.isSafeInteger(patientId) &&
        patientId > 0;

    const {
        data: patient,
        isLoading: isPatientLoading,
    } = usePatient(validPatientId ? patientId : 0);

    // Patient identity
    const fullName = patient
        ? getPatientFullName(patient)
        : "";

    const initials = patient
        ? getPatientInitials(patient)
        : "";

    // Permissions
    const canViewResult = useHasAccess({
        permissions: [PERMISSIONS.LAB_RESULTS_VIEW],
    });

    const canRecordResult = useHasAccess({
        permissions: [PERMISSIONS.LAB_RESULTS_CREATE],
    });

    const canCancel = useHasAccess({
        permissions: [PERMISSIONS.LAB_ORDERS_UPDATE],
    });

    // Order actions
    const actions = getLabOrderActions({
        canViewResult,
        canRecordResult,
        canCancel,
    });

    const headerActions = actions
        .filter((action) => action.visible)
        .map(({ label, icon: Icon, variant, onClick }) => (
            <Button
                key={label}
                variant={variant}
                onClick={onClick}
            >
                <Icon className="size-4" />
                {label}
            </Button>
        ));

    // Build tabs only when order data is available.
    const tabs = order && patient ? getLabTabs({ order, patient }) : [];

    return (
        <div className="mx-auto w-full space-y-6 pb-8">

            <Breadcrumb
                items={[
                    { label: "Laboratory", to: LAB_PATHS.dashboard,},
                    { label: "Orders", to: LAB_PATHS.orders,},
                    { label: "Order details",},
                ]}
            />

            {/* Loading and error states */}
            {!validOrderId && (
                <p className="text-sm text-destructive">
                    Invalid laboratory order ID.
                </p>
            )}

            {validOrderId && isOrderLoading && (
                <p className="text-sm text-muted-foreground">
                    Loading laboratory order...
                </p>
            )}

            {validOrderId && isOrderError && (
                <p className="text-sm text-destructive">
                    Unable to load laboratory order details.
                </p>
            )}

            {/* Patient identity */}
            {isPatientLoading && <PatientIdentitySkeleton />}
            {patient && (
                <PatientIdentityHeader
                    patient={patient}
                    fullName={fullName}
                    initials={initials}
                    formatDate={formatDate}
                    formatLabel={formatLabel}
                    actions={headerActions}
                />
            )}

            {/* Order review */}
            {order && (
                <>
                    <RecordTabs
                        options={labOrderReviewOptions}
                        activeTab={activeTab}
                        onTabChange={setActiveTab}
                    />

                    <LabTabPanels
                        panels={tabs}
                        activeTab={activeTab}
                    />
                </>
            )}
        </div>
    );
}
