import { Receipt } from "lucide-react";

import PageHeader from "@/components/share/PageHeader";
import { SummaryCard } from "@/components/share/SummaryCard";
import { BILLING_PATHS } from "../constants/billingPaths";
import { useInvoiceCount } from "../hooks/queries";
import { getInvoiceSummaryStats } from "../constants/summaryStat";
import InvoiceTable from "../components/InvoiceTable";

export default function InvoicesDashboard() {
    const counts = useInvoiceCount();
    const summaryState = getInvoiceSummaryStats(counts);

    return (
        <div className="mx-auto w-full space-y-6 pb-8">
            <PageHeader
                icon={Receipt}
                title="Invoice dashboard"
                description="Monitor and manage patient invoices and payment statuses."
                prevNavAria="Back to modules"
                preNavTitle="Back to modules"
                prevNavPath={BILLING_PATHS.billing}
            />

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {summaryState.map((stat) => (
                    <SummaryCard key={stat.label} {...stat} />
                ))}
            </div>

            <InvoiceTable />
        </div>
    );
}