import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import { laboratoryApi } from "../api/laboratory.api";
import type { CreateOrderInput, OrderStatusInput, CreateResultInput } from "../schemas/schema";
import type { LabOrdersParams } from "../types"

export const laboratoryKeys = {
    all: ["laboratory"] as const,
    orders: () => [...laboratoryKeys.all, "orders"] as const,
    ordersList: (
        params?: LabOrdersParams
    ) => [...laboratoryKeys.all, "orders", params] as const,
    order: (id: number) => [...laboratoryKeys.orders(), "detail", id] as const,
    ordersByPatient: (
            patientId: number,
            params?: LabOrdersParams
        ) => [...laboratoryKeys.orders(), "by-patient", patientId, params] as const,
    ordersByEncounter: (encounterId: number) =>
        [...laboratoryKeys.orders(), "by-encounter", encounterId] as const,

    results: () => [...laboratoryKeys.all, "results"] as const,
    resultsByPatient: (
            patientId: number,
            params?: { page?: number; limit?: number }
        ) => [...laboratoryKeys.results(), "by-patient", patientId, params] as const,
    resultsByOrder: (orderId: number) =>
        [...laboratoryKeys.results(), "by-order", orderId] as const,
};


// orders 
export function useCreateLabOrder() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: CreateOrderInput) => laboratoryApi.createOrder(data),
        onSuccess: (_result, variables) => {
            queryClient.invalidateQueries({
                queryKey: [
                    ...laboratoryKeys.orders(),
                    "by-patient",
                    variables.patient_id,
                    ],
                });
            queryClient.invalidateQueries({
                queryKey: laboratoryKeys.ordersByEncounter(variables.encounter_id),
                });
            queryClient.invalidateQueries({ 
                queryKey: laboratoryKeys.orders() 
                });
            },
        });
}

export function useUpdateLabOrderStatus() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: OrderStatusInput }) =>
            laboratoryApi.updateOrderStatus(id, data),
            onSuccess: (_result, variables) => {
                queryClient.invalidateQueries({
                    queryKey: laboratoryKeys.order(variables.id),
                });
                queryClient.invalidateQueries({ queryKey: laboratoryKeys.orders() });
                },
        });
}

// results
export function useCreateLabResult() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: CreateResultInput) => laboratoryApi.createResult(data),
        onSuccess: (result, variables) => {

            // CreateResultInput carries lab_order_id but not patient_id, so use
            // the response (which has both) to invalidate the patient list.

            queryClient.invalidateQueries({
                queryKey: laboratoryKeys.resultsByOrder(variables.lab_order_id),
            });
            queryClient.invalidateQueries({
                queryKey: [
                ...laboratoryKeys.results(),
                "by-patient",
                result.patient_id,
                ],
            });

            // A new result likely also changes the order's status (e.g. to
            // "completed"), so refresh that order specifically.

            queryClient.invalidateQueries({
                queryKey: laboratoryKeys.order(variables.lab_order_id),
            });

            queryClient.invalidateQueries({ 
                queryKey: laboratoryKeys.orders() 
            });
        },
    });
}