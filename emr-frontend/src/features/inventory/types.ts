
export type MovementType =
    | "receipt"
    | "issue"
    | "adjustment";

export interface CreateItemInput {
    name: string;
    category?: string;
    unit?: string;
    reorder_level?: number;
}


export interface CreateMovementInput {
    item_id: number;
    type: MovementType;
    quantity: number;
    reason?: string;
}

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

export type ItemStatus = string;