import { AlertTriangle, Boxes } from "lucide-react";

type StatState = {
    value?: number;
    isLoading: boolean;
    isError: boolean;
};

export function getInventoryKPIStats({ total, low }: { total: StatState; low: StatState }) {
    return [
        {
            id: "total-inventory-items",
            label: "Total Inventory Items",
            value: total.value,
            loading: total.isLoading,
            error: total.isError,
            description: "Total inventory items in the system",
            icon: Boxes,
            iconClass: "text-blue-600 bg-blue-100",
        },
        {
            id: "total-low-stock-items",
            label: "Low Stock Items",
            value: low.value,
            loading: low.isLoading,
            error: low.isError,
            description: "Inventory items with low stock levels",
            icon: AlertTriangle,
            iconClass: "text-amber-600 bg-amber-100",
        },
    ];
}