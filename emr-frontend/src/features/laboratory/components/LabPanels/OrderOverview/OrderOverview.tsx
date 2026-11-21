import type { OrderResponse } from "@/features/laboratory/types";
import OrderInformation from "./OrderInformation";
import OrderTestDetails from "./OrderTestDetails";
import type { Patient } from "@/features/patients";

interface OrderOverviewProps {
    order: OrderResponse;
    patient: Patient;
}

export default function OrderOverview({ order, patient }: OrderOverviewProps) {
    return (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            {/* Order information and timeline */}
            <div className="space-y-5 xl:col-span-2">
                <OrderInformation order={order} />
                {/* <OrderTimeline order={order} /> */}
            </div>

            {/* Test details */}
            <div className="xl:col-span-1">
                <OrderTestDetails 
                    order={order} 
                    patient={patient}
                />
            </div>
        </div>
    );
}