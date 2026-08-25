import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    CreateItemInput,
    CreateMovementInput,
    ItemResponse,
    MovementResponse,
} from "../types";

export const inventoryApi = {
    // Items
    createItem: (data: CreateItemInput) =>
        apiClient.post<ItemResponse>(
            API_ENDPOINTS.inventory.inventoryItems,
            data
    ),

    getItem: (id: number) =>
        apiClient.get<ItemResponse>(
            API_ENDPOINTS.inventory.inventoryItem(id)
    ),

    listItems:(params?: {
        page?: number;
        limit?: number;
    }
    ) =>
        apiClient.get<ItemResponse>(
            API_ENDPOINTS.inventory.inventoryItems,
            { 
                params,
                includeMeta: true,
            }
    ),

    // Movements
    createMovement: (data: CreateMovementInput) =>
        apiClient.post<MovementResponse>(
            API_ENDPOINTS.inventory.stockMovements,
            data
    ),

    listItemMovements: (id: number) =>
        apiClient.get<MovementResponse[]>(
            API_ENDPOINTS.inventory.itemMovements(id)
    ),
};