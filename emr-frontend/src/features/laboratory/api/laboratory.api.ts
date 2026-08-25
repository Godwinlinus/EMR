import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    CreateOrderInput,
    OrderStatusInput,
    OrderResponse,
    CreateResultInput,
    ResultResponse,
} from "../types";
import type { ApiPaginated } from "@/types/api";

export const laboratoryApi = {
    // Lab orders
    createOrder: (data: CreateOrderInput) =>
        apiClient.post<OrderResponse>(
            API_ENDPOINTS.laboratory.labOrders,
            data
    ),

    getOrder: (id: number) =>
        apiClient.get<OrderResponse>(
            API_ENDPOINTS.laboratory.labOrder(id)
    ),

    listOrdersByPatient: (
        patientId: number,
        params?: {
            page?: number;
            limit?: number;
        }
    ) =>
        apiClient.get<ApiPaginated<OrderResponse[]>>(
            API_ENDPOINTS.laboratory.ordersByPatient(patientId),
            { 
                params,
                includeMeta: true,
            }
    ),

    listOrdersByEncounter: (encounterId: number) =>
        apiClient.get<OrderResponse[]>(
            API_ENDPOINTS.laboratory.ordersByEncounter(encounterId)
    ),

    updateOrderStatus: (
        id: number,
        data: OrderStatusInput
    ) =>
        apiClient.patch<OrderResponse>(
            API_ENDPOINTS.laboratory.updateOrderStatus(id),
            data
    ),

    // Lab results
    createResult: (data: CreateResultInput) =>
        apiClient.post<ResultResponse>(
            API_ENDPOINTS.laboratory.labResults,
            data
    ),

    listResultsByPatient: (
        patientId: number,
        params?: {
            page?: number;
            limit?: number;
        }
    ) =>
        apiClient.get<ResultResponse[]>(
            API_ENDPOINTS.laboratory.resultsByPatient(patientId),
            { params }
        ),

    listResultsByOrder: (orderId: number) =>
        apiClient.get<ResultResponse[]>(
            API_ENDPOINTS.laboratory.resultsByOrder(orderId)
    ),
}