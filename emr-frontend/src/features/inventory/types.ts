import type { MovementType, ItemStatus } from "./schemas/schema";

export interface ItemResponse {
    id: number;
    name: string;
    category: string | null;
    unit: string | null;
    reorder_level: number | null;
    quantity_on_hand: number;
    status: ItemStatus;
    created_at: string;
    updated_at: string;
}

export interface MovementResponse {
    id: number;
    item_id: number;
    type: MovementType;
    quantity: number;
    reason: string | null;
    performed_by: number;
    created_at: string;
}

//  this is a placeolder pending when the backend will the correponding endpoints
export interface InventorySummary {
    total_items: number;
    low_stock: number;
    out_of_stock: number;
    by_category: Record<string, number>;
}