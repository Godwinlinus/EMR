import type { Patient } from "@/features/patients";
import type {
    OrderResponse,
} from "../types";

import OrderOverview from "./LabPanels/OrderOverview/OrderOverview";
import LabHistoryTable from "./LabPanels/LabHistory/LabHistoryTable";

interface LabTabsProps {
    order: OrderResponse;
    patient: Patient;
}

export function getLabTabs({
    order,
    patient,
}: LabTabsProps) {
    return [
        {
            value: "overview",
            content: (
                <OrderOverview
                    order={order}
                    patient={patient}
                />
            ),
        },
        {
            value: "lab history",
            content: (
                <LabHistoryTable 
                    patientId={patient.id} 
                />
            ),
        }
    ];
}