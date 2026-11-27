import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogTrigger,
} from "@/components/ui/dialog";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { useLabResultsByOrder } from "../hooks/queries";
import { formatDate } from "@/components/share/Fomats";

import type { OrderResponse } from "../types";
import type { Patient } from "@/features/patients";

interface Props {
    order: OrderResponse;
    patient: Patient;
}

export default function ResultsPopover({ order, patient }: Props) {
    return (
        <Dialog>
            <DialogTrigger render={<Button variant="outline" size="sm" />}>
                View Results
            </DialogTrigger>

            <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-4xl max-h-[90vh] overflow-y-auto">

                <ResultsList
                    orderId={order.id}
                    order={order}
                    patient={patient}
                />

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => window.print()}
                    >
                        Print Report
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

interface ResultsListProps {
    orderId: number;
    order: OrderResponse;
    patient: Patient;
}

function ResultsList({
    orderId,
    order,
    patient,
}: ResultsListProps) {
    const { data, isPending, isError } = useLabResultsByOrder(orderId);

    if (isPending) {
        return <Skeleton className="h-40 w-full" />;
    }

    if (isError) {
        return (
            <p className="text-sm text-destructive">
                Could not load laboratory results.
            </p>
        );
    }

    if (!data?.length) {
        return (
            <p className="rounded-lg border p-6 text-center text-sm text-muted-foreground">
                No results have been recorded for this investigation.
            </p>
        );
    }

    return (
        <div className="space-y-6">
            {/* Patient and Investigation Information */}
            <section className="rounded-lg p-4">
                <div className="mb-4 border-b pb-3">
                    <h3 className="font-semibold">
                        Patient Information
                    </h3>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <ReportField
                        label="Patient Name"
                        value={`${patient.first_name} ${patient.last_name}`}
                    />

                    <ReportField
                        label="Hospital Number"
                        value={patient.patient_number}
                    />

                    <ReportField
                        label="Investigation"
                        value={order.test_name}
                    />

                    <ReportField
                        label="Date Requested"
                        value={formatDate(order.created_at)}
                    />

                    <ReportField
                        label="Date Updated"
                        value={formatDate(order.updated_at)}
                    />
                </div>
            </section>

            {/* Results Table */}
            <section className="space-y-3">
                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Result</TableHead>
                                <TableHead>Unit</TableHead>
                                <TableHead>Reference Value</TableHead>
                                <TableHead>Flag</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {data.map((result) => (
                                <TableRow key={result.id}>
                                    <TableCell className="font-semibold">
                                        {result.result_value}
                                    </TableCell>

                                    <TableCell>
                                        {result.unit || "—"}
                                    </TableCell>

                                    <TableCell>
                                        {result.reference_range || "—"}
                                    </TableCell>

                                    <TableCell>
                                        <ResultFlag
                                            flag={result.abnormal_flag}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </section>
        </div>
    );
}

function ReportField({
    label,
    value,
}: {
    label: string;
    value: string | number;
}) {
    return (
        <div className="space-y-1 min-w-0">
            <p className="text-xs text-muted-foreground">
                {label}
            </p>
            <p className="break-words text-sm font-medium">
                {value || "—"}
            </p>
        </div>
    );
}

function ResultFlag({ flag }: { flag: string | null }) {
    const normalized = flag?.toLowerCase();

    const styles: Record<string, string> = {
        normal: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
        abnormal: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
        critical: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    };

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                styles[normalized || ""] ||
                "bg-muted text-muted-foreground"
            }`}
        >
            {flag || "Not flagged"}
        </span>
    );
}
