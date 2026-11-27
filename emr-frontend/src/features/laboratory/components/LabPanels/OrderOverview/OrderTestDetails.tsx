
import { Button } from "@/components/ui/button";
import type { OrderResponse } from "@/features/laboratory/types";
import type { Patient } from "@/features/patients";

import {
    FlaskConical,
    FilePlus2,
    Printer,
} from "lucide-react";

import { useState } from "react";
import StatusOptions from "../../StatusUpdate";
import LabResultForm from "../../LabResultForm";
import ResultsPopover from "../../TestResult";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";

interface Props {
    order: OrderResponse;
    patient: Patient;
}

export default function OrderTestDetails({ order, patient }: Props) {

    const [resultOpen, setResultOpen] = useState(false);
    const canViewResult = useHasAccess({
        permissions: [PERMISSIONS.LAB_RESULTS_VIEW]
    });
    const canPrint = order.status === "completed" || status === "cancelled";

    const details = [
        { label: "Test Name", value: order.test_name },
        { label: "Test Code", value: order.test_code || "Not available" },
        { label: "Patient ID", value: patient.patient_number },
        { label: "Encounter ID", value: order.encounter_id },
    ];

    return (
        <>
            <section className="rounded-xl border bg-card p-4 sm:p-5">

                {/* Actions */}
                {order.status !== "completed" &&
                    order.status !== "cancelled" && ( 
                        <div className="flex flex-col gap-2 border-b pb-4 sm:flex-row">
                            <StatusOptions
                                orderId={order.id}
                                currentStatus={order.status}
                            />

                            <Button className="w-full sm:w-auto" onClick={() => setResultOpen(true)}>
                                <FilePlus2 className="size-4" />
                                Record Results
                            </Button>
                        </div>                           
                        
                    )}

                {/* actions after result has been completed */}
                {order.status == "completed" && (
                    <div className="flex flex-col gap-2 border-b pb-4 sm:flex-row">
                        {canPrint && (
                            <Button variant="outline" size="sm" >
                                <Printer className="size-4" />
                                Print result
                            </Button>
                        )}
                        {canViewResult && 
                            <ResultsPopover 
                                order={order}
                                patient={patient}
                            />
                        }
                    </div>
                )}

                {/* Section Header */}
                <div className="mb-5 mt-5 flex items-center gap-2">
                    <div className="rounded-lg bg-primary/10 p-2">
                        <FlaskConical className="size-5 text-primary" />
                    </div>

                    <div>
                        <h2 className="font-semibold">Test Details</h2>
                        <p className="text-xs text-muted-foreground">
                            Laboratory investigation information
                        </p>
                    </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
                    {details.map((detail) => (
                        <div key={detail.label} className="min-w-0 space-y-1">
                            <p className="text-xs font-medium text-muted-foreground">
                                {detail.label}
                            </p>

                            <p className="break-words text-sm font-medium">
                                {detail.value}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Result Form Dialog */}
            <LabResultForm 
                order={order} 
                open={resultOpen} 
                onOpenChange={setResultOpen} 
            />
        </>
    );
}
