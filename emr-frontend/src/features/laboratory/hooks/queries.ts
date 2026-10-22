import {
    useQuery
} from "@tanstack/react-query";
import { laboratoryApi } from "../api/laboratory.api";
import { laboratoryKeys } from "./mutations";

// orders 
export function useLabOrder(id: number, options?: { enabled?: boolean }) {
    return useQuery({
        queryKey: laboratoryKeys.order(id),
        queryFn: () => laboratoryApi.getOrder(id),
        enabled: options?.enabled ?? Boolean(id),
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

