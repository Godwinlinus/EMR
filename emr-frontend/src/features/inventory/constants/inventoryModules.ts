
import {
    LayoutDashboard,
    Package,
    ArrowLeftRight,
    AlertTriangle,
    ClipboardCheck,
} from "lucide-react";

import { INVENTORY_PATHS } from "./inventoryPaths";

export function getInventoryModules() {
    return [
        {
            label: "Overview",
            description: "Inventory dashboard and stock insights",
            icon: LayoutDashboard,
            iconClass: "bg-blue-100 text-blue-600",
            path: INVENTORY_PATHS.inventory,
        },
        {
            label: "Inventory Items",
            description: "Item catalogue and stock levels",
            icon: Package,
            iconClass: "bg-violet-100 text-violet-600",
            path: INVENTORY_PATHS.items,
        },
        {
            label: "Stock Movements",
            description: "Track stock receipts, issues and adjustments",
            icon: ArrowLeftRight,
            iconClass: "bg-amber-100 text-amber-600",
            path: INVENTORY_PATHS.stockMovements,
        },
        {
            label: "Low Stock",
            description: "Monitor low stock levels and reorder requirements",
            icon: AlertTriangle,
            iconClass: "bg-rose-100 text-rose-600",
            path: INVENTORY_PATHS.lowStock,
        },
        {
            label: "Stock Audit",
            description: "Review stock records and reconcile discrepancies",
            icon: ClipboardCheck,
            iconClass: "bg-emerald-100 text-emerald-600",
            path: INVENTORY_PATHS.audit,
        },
    ];
}
