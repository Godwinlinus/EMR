import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import Breadcrumb from "@/components/share/Breadcrumb";
import PatientIdentityHeader from "@/features/patients/components/PatientIdentityHeader";
import RecordTabs from "@/components/share/RecordNavigation";
import { formatDate, formatLabel } from "@/components/share/Fomats";

import {
    getPatientFullName,
    getPatientInitials,
} from "@/features/patients/utils/patientUtils";

import { usePatient } from "@/features/patients";

import { LAB_PATHS } from "../constants/labPaths";
import { labOrderReviewOptions } from "../constants/labTabOptions";

import { useLabOrder } from "../hooks/queries";
import LabTabPanels from "../components/LabPanelsConfig";
import { getLabTabs } from "../components/LatTabsArray";
import PatientIdentitySkeleton from "@/features/patients/skeletons/PatientIdentitySkeleton";
import OrderOverviewSkeleton from "../components/LabPanels/OrderOverview/OverviewSkeleton";
import ErrorState from "@/components/share/ErrorState";

const DEFAULT_TAB = "overview";

const isValidId = (value: unknown): value is number =>
    typeof value === "number" && Number.isSafeInteger(value) && value > 0;

export default function LabOrderDetails() {
    const [selectedTab, setSelectedTab] = useState(DEFAULT_TAB);

    const { id } = useParams<{ id: string }>();

    // Validate route parameter
    const orderId = Number(id);
    const validOrderId = isValidId(orderId);

    const {
        data: order,
        isLoading: isOrderLoading,
        isError: isOrderError,
        refetch: refetchOrder,
    } = useLabOrder(orderId, { enabled: validOrderId });

    // Patient data (only fetched once the order is known)
    const patientId = order?.patient_id;
    const validPatientId = isValidId(patientId);

    const {
        data: patient,
        isLoading: isPatientLoading,
        isError: isPatientError,
        refetch: refetchPatient,
    } = usePatient(patientId as number, { enabled: validPatientId });

    // Patient identity
    const fullName = patient ? getPatientFullName(patient) : "";
    const initials = patient ? getPatientInitials(patient) : "";

    // Build tabs only when both order and patient are available.
    const tabs = useMemo(
        () => (order && patient ? getLabTabs({ order, patient }) : []),
        [order, patient],
    );

    // Fall back to the first available tab if the selected one is not offered.
    const activeTab = labOrderReviewOptions.some(
        (option) => option.value === selectedTab,
    )
        ? selectedTab
        : (labOrderReviewOptions[0]?.value ?? DEFAULT_TAB);

    const showPatientSkeleton =
        validOrderId && (isOrderLoading || (validPatientId && isPatientLoading));

    return (
        <div className="mx-auto w-full space-y-6 pb-8">
            <Breadcrumb
                items={[
                    { label: "Laboratory", to: LAB_PATHS.laboratory },
                    { label: "Orders", to: LAB_PATHS.orders },
                    { label: "Order details" },
                ]}
            />

            {/* Patient error states */}
            {order && isPatientError && (
                <ErrorState
                    title="Unable to load patient"
                    description="The order was retrieved, but we couldn't load the associated patient details."
                    onRetry={refetchPatient}
                />
            )}

            {/* Loading states */}
            {showPatientSkeleton && <PatientIdentitySkeleton />}           
            

            {/* Patient identity */}
            {patient && (
                <PatientIdentityHeader
                    patient={patient}
                    fullName={fullName}
                    initials={initials}
                    formatDate={formatDate}
                    formatLabel={formatLabel}
                    prevNavAria="back to orders"
                    preNavTitle="Back to orders"
                    prevNavPath={LAB_PATHS.orders}
                />
            )}
            
             {/* Order error states */}
            {!validOrderId && (
                <ErrorState
                    title="Invalid order"
                    description="The laboratory order ID is invalid. Please check the URL and try again."
                />
            )}

            {validOrderId && isOrderError && (
                <ErrorState
                    title="Unable to load order"
                    description="We couldn't retrieve the laboratory order details. Please try again."
                    onRetry={refetchOrder}
                />
            )}

            {/* order loading states */}
            {!isPatientLoading && validOrderId && isOrderLoading && <OrderOverviewSkeleton />}

            {/* Order review: needs both order and patient */}
            {order && patient && (
                <>
                    <RecordTabs
                        options={labOrderReviewOptions}
                        activeTab={activeTab}
                        onTabChange={setSelectedTab}
                    />

                    <LabTabPanels panels={tabs} activeTab={activeTab} />
                </>
            )}
        </div>
    );
}