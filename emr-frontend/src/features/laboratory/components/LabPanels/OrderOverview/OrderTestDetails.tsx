import type { OrderResponse } from "@/features/laboratory/types";
import type { Patient } from "@/features/patients";
import { FlaskConical } from "lucide-react";

interface Props {
    order: OrderResponse;
    patient: Patient;
}

export default function OrderTestDetails({ order, patient }: Props) {
    return (
        <section className="rounded-xl border bg-card p-5">
            <div className="mb-5 flex items-center gap-2">
                <FlaskConical className="size-5 text-primary" />
                <h2 className="font-semibold">Test Details</h2>
            </div>

            <div className="space-y-4">
                <div>
                    <p className="text-xs text-muted-foreground">Test Name</p>
                    <p className="mt-1 text-sm font-medium">
                        {order.test_name}
                    </p>
                </div>

                <div>
                    <p className="text-xs text-muted-foreground">Test Code</p>
                    <p className="mt-1 text-sm font-medium">
                        {order.test_code || "Not available"}
                    </p>
                </div>

                <div>
                    <p className="text-xs text-muted-foreground">Patient ID</p>
                    <p className="mt-1 text-sm font-medium">
                        {patient.patient_number}
                    </p>
                </div>

                <div>
                    <p className="text-xs text-muted-foreground">Encounter ID</p>
                    <p className="mt-1 text-sm font-medium">
                        {order.encounter_id}
                    </p>
                </div>
            </div>
        </section>
    );
}