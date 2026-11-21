import {
    useQuery,
    useQueries,
    keepPreviousData,
} from "@tanstack/react-query";
import { laboratoryApi } from "../api/laboratory.api";
import { laboratoryKeys } from "./mutations";
import type { LabOrdersParams } from "../types";
import { SUMMARY_STATUSES } from "../constants/summaryStatuses";

// orders 
export function useLabOrder(id: number, options?: { enabled?: boolean }) {
    return useQuery({
        queryKey: laboratoryKeys.order(id),
        queryFn: () => laboratoryApi.getOrder(id),
        enabled: Boolean(id) && (options?.enabled ?? true),
    });
}

export function useLabOrders( 
    params?: LabOrdersParams,
    options?: { enabled?: boolean }
) {
    return useQuery({
        queryKey: laboratoryKeys.ordersList(params),
        queryFn: () => laboratoryApi.orders(params),
        enabled: options?.enabled ?? true,
        placeholderData: keepPreviousData,
    })
}

export function useLabOrdersCount() {
    return useQueries({
        queries: [undefined, ...SUMMARY_STATUSES].map((status) => ({
            queryKey: laboratoryKeys.ordersList({ status, limit: 1 }),
            queryFn: () => laboratoryApi.orders({ status, limit: 1 }),
        })),
        combine: (results) => ({
            total: results[0].data?.meta.total,
            sampleCollected: results[1].data?.meta.total,
            inProgress: results[2].data?.meta.total,
            completed: results[3].data?.meta.total,
            cancelled: results[4].data?.meta.total,
        }),
    });
}

export function useLabOrdersByPatients(
        patientId: number,
        params?: { page?: number; limit?: number },
        options?: { enabled?: boolean }
    ) {
        return useQuery({
            queryKey: laboratoryKeys.ordersByPatient(patientId, params),
            queryFn: () => laboratoryApi.listOrdersByPatient(patientId, params),
            enabled: options?.enabled ?? Boolean(patientId),
        });
}

export function useLabOrdersByEncounter(
        encounterId: number,
        options?: { enabled?: boolean }
    ) {
        return useQuery({
            queryKey: laboratoryKeys.ordersByEncounter(encounterId),
            queryFn: () => laboratoryApi.listOrdersByEncounter(encounterId),
            enabled: options?.enabled ?? Boolean(encounterId),
        });
}

// results 
export function useLabResultsByPatients(
        patientId: number,
        params?: { page?: number; limit?: number },
        options?: { enabled?: boolean }
    ) {
    return useQuery({
        queryKey: laboratoryKeys.resultsByPatient(patientId, params),
        queryFn: () => laboratoryApi.listResultsByPatient(patientId, params),
        enabled: options?.enabled ?? Boolean(patientId),
    });
}

export function useLabResultsByOrder(
        orderId: number,
        options?: { enabled?: boolean }
    ) {
        return useQuery({
            queryKey: laboratoryKeys.resultsByOrder(orderId),
            queryFn: () => laboratoryApi.listResultsByOrder(orderId),
            enabled: options?.enabled ?? Boolean(orderId),
        });
}

