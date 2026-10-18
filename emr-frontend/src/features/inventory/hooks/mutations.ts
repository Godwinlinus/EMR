import {
    useQueryClient,
} from "@tanstack/react-query";
import { inventoryApi } from "../api/inventory.api";
import type { CreateItemInput, CreateMovementInput } from "../schemas/schema";
import { useMutationWithIdempotency } from "@/hooks/useMutationWithIdempotency";

export const inventoryKeys = {
    all: ["inventory"] as const,

    items: () => [...inventoryKeys.all, "items"] as const,
    item: (id: number) => [...inventoryKeys.items(), "detail", id] as const,
    itemsList: (params?: {category?: string; low_stock?: boolean; page?: number; limit?: number }) =>
        [...inventoryKeys.items(), "list", params] as const,

    movements: () => [...inventoryKeys.all, "movements"] as const,
    itemMovements: (itemId: number) =>
        [...inventoryKeys.movements(), "by-item", itemId] as const,
};

// Items
export function useCreateInventoryItem() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
            mutationFn: (data: CreateItemInput, idempotencyKey?: string) => inventoryApi.createItem(data, idempotencyKey),
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: inventoryKeys.items() });
                },
        });
}

// movements 
export function useCreateMovement() {
    const queryClient = useQueryClient();
    
    return useMutationWithIdempotency({
        mutationFn: (data: CreateMovementInput, idempotencyKey?: string) =>
            inventoryApi.createMovement(data, idempotencyKey),
            onSuccess: (_result, variables) => {

                // A stock movement changes the item's on-hand quantity, so refresh
                // both its detail and its movement history.
                
                queryClient.invalidateQueries({
                    queryKey: inventoryKeys.item(variables.item_id),
                });
                queryClient.invalidateQueries({
                    queryKey: inventoryKeys.itemMovements(variables.item_id),
                });
                queryClient.invalidateQueries({ queryKey: inventoryKeys.items() });
            },
        });
}