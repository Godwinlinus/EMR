import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    ItemResponse,
    MovementResponse,
} from "../types";
import type {
    CreateItemInput,
    CreateMovementInput,
} from "../schemas/schema";
import type { ApiPaginated } from "@/types/api";

export const inventoryApi = {
    // Items
    createItem: (data: CreateItemInput, idempotencyKey?: string) =>
        apiClient.post<ItemResponse>(
            API_ENDPOINTS.inventory.inventoryItems,
            data,
            {
                idempotencyKey,
            }
        ),

    getItem: (id: number) =>
        apiClient.get<ItemResponse>(
            API_ENDPOINTS.inventory.inventoryItem(id)
    ),

    listItems:(params?: {
        category?: string;
        low_stock?: boolean;
        page?: number;
        limit?: number;
    }
    ) =>
        apiClient.get<ApiPaginated<ItemResponse[]>>(
            API_ENDPOINTS.inventory.inventoryItems,
            { 
                params
            }
    ),

    // Movements
    createMovement: (data: CreateMovementInput, idempotencyKey?: string) =>
        apiClient.post<MovementResponse>(
            API_ENDPOINTS.inventory.stockMovements,
            data,
            {
                idempotencyKey,
            }
        ),

    listItemMovements: (id: number) =>
        apiClient.get<MovementResponse[]>(
            API_ENDPOINTS.inventory.itemMovements(id)
    ),
};