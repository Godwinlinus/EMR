import { useMemo, useState } from "react";
import { Boxes } from "lucide-react";

import PageHeader from "@/components/share/PageHeader";
import { SummaryCard } from "@/components/share/SummaryCard";
import { ChartCard } from "@/features/reports/components/ChartCard";
import { BarSummary } from "@/features/reports/components/BarSummary";
import { countBy } from "@/features/reports/utils/chart-utils";

import { INVENTORY_PATHS } from "../constants/inventoryPaths";
import { getInventoryKPIStats } from "../constants/summaryStats";
import { useInventoryItems } from "../hooks/queries";
import CategoryFilter from "../components/CategoryFilter";
import { NeedsAttentionList } from "../components/NeedsAttentionList";
import { totalOf } from "../utils/pagination";
import { sortByUrgency } from "../utils/inventory-utils";

const SCAN_LIMIT = 100;       // confirm the backend's max page size
const LOW_STOCK_LIMIT = 100;

export default function InventoryOverview() {
    const [categoryFilter, setCategoryFilter] = useState<string>();

    const scan = useInventoryItems({ limit: SCAN_LIMIT });
    const totalQ = useInventoryItems({ category: categoryFilter, limit: 1 });
    const lowQ = useInventoryItems({ category: categoryFilter, low_stock: true, limit: LOW_STOCK_LIMIT });

    // Categories + chart (unfiltered scan)
    const scanItems = scan.data?.data;
    const scanTotal = totalOf(scan.data);
    const scanPartial = scanTotal !== undefined && scanTotal > (scanItems?.length ?? 0);

    const categories = useMemo(
        () => [...new Set((scanItems ?? []).map((i) => i.category).filter((c): c is string => !!c))].sort(),
        [scanItems],
    );
    const byCategory = useMemo(
        () => countBy(scanItems ?? [], (i) => i.category ?? "Uncategorized"),
        [scanItems],
    );

    // Needs attention
    const lowItems = lowQ.data?.data;
    const attention = useMemo(() => sortByUrgency(lowItems ?? []).slice(0, 6), [lowItems]);

    const stats = getInventoryKPIStats({
        total: { value: totalOf(totalQ.data), isLoading: totalQ.isLoading, isError: totalQ.isError },
        low:   { value: totalOf(lowQ.data),   isLoading: lowQ.isLoading,   isError: lowQ.isError },
    });

    return (
        <div className="w-full space-y-6 pb-8">
            <PageHeader
                icon={Boxes}
                title="Inventory Overview"
                description="Monitor inventory levels, stock movements, and product performance."
                prevNavAria="back to modules"
                preNavTitle="Back to modules"
                prevNavPath={INVENTORY_PATHS.inventory}
            />

            <div className="flex justify-end">
                <CategoryFilter
                    categories={categories}
                    selectedCategory={categoryFilter}
                    onCategoryChange={setCategoryFilter}
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                {stats.map(({ id, ...stat }) => (
                    <SummaryCard key={id} {...stat} />
                ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <ChartCard title="Needs attention" loading={lowQ.isLoading} error={lowQ.isError}>
                    <NeedsAttentionList items={attention} viewAllPath={INVENTORY_PATHS.lowStock} />
                </ChartCard>

                <ChartCard title="Items by category" loading={scan.isLoading} error={scan.isError}>
                    <BarSummary data={byCategory} />
                    {scanPartial && (
                        <p className="mt-2 text-xs text-muted-foreground">
                            Based on the first {scanItems?.length} of {scanTotal} items
                        </p>
                    )}
                </ChartCard>
            </div>
        </div>
    );
}