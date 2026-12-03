import {
    keepPreviousData,
    useQuery,
} from "@tanstack/react-query";
import { inventoryKeys } from "./mutations";
import { inventoryApi } from "../api/inventory.api";

export function useInventoryItem(id: number, options?: { enabled?: boolean }) {
    return useQuery({
        queryKey: inventoryKeys.item(id),
        queryFn: () => inventoryApi.getItem(id),
        enabled: options?.enabled ?? Boolean(id),
    });
}

export function useInventoryItems(params?: { category?: string; low_stock?: boolean; page?: number; limit?: number }) {
    return useQuery({
        queryKey: inventoryKeys.itemsList(params),
        queryFn: () => inventoryApi.listItems(params),
        placeholderData: keepPreviousData,
    });
}

// movements 
export function useItemMovements(
        itemId: number,
        options?: { enabled?: boolean }
    ) {
    return useQuery({
        queryKey: inventoryKeys.itemMovements(itemId),
        queryFn: () => inventoryApi.listItemMovements(itemId),
        enabled: options?.enabled ?? Boolean(itemId),
        });
}