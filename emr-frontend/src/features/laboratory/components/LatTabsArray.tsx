import type { Patient } from "@/features/patients";
import type {
    OrderResponse,
} from "../types";

import OrderOverview from "./LabPanels/OrderOverview/OrderOverview";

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
            value: "history",
            content: <div>Order History</div>,
        },
        {
            value: "orders",
            content: <div>Related Orders</div>,
        },
        {
            value: "timeline",
            content: <div>Order Timeline</div>,
        },
    ];
}