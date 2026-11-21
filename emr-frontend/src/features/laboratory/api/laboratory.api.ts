import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    LabOrdersParams,
    OrderResponse,
    ResultResponse,
} from "../types";
import type {
    CreateResultInput,
    CreateOrderInput,
    OrderStatusInput,
} from "../schemas/schema"
import type { ApiPaginated } from "@/types/api";

export const laboratoryApi = {
    // Lab orders
    createOrder: (data: CreateOrderInput, idempotencyKey?: string) =>
        apiClient.post<OrderResponse>(
            API_ENDPOINTS.laboratory.labOrders,
            data,
            {
                idempotencyKey,
            }
        ),

    getOrder: (id: number) =>
        apiClient.get<OrderResponse>(
            API_ENDPOINTS.laboratory.labOrder(id)
    ),

    orders: (params?: LabOrdersParams) =>
    apiClient.get<ApiPaginated<OrderResponse[]>>(
        API_ENDPOINTS.laboratory.labOrders,
        { params }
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
                params
            }
    ),

    listOrdersByEncounter: (encounterId: number) =>
        apiClient.get<OrderResponse[]>(
            API_ENDPOINTS.laboratory.ordersByEncounter(encounterId)
    ),

    updateOrderStatus: (
        id: number,
        data: OrderStatusInput,
        idempotencyKey?: string
    ) =>
        apiClient.patch<OrderResponse>(
            API_ENDPOINTS.laboratory.updateOrderStatus(id),
            data,
            {
                idempotencyKey,
            }
        ),

    // Lab results
    createResult: (data: CreateResultInput, idempotencyKey?: string) =>
        apiClient.post<ResultResponse>(
            API_ENDPOINTS.laboratory.labResults,
            data,
            {
                idempotencyKey,
            }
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