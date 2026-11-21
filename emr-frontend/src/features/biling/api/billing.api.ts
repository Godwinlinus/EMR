import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";
import type { ApiPaginated } from "@/types/api";

import type {
    PaymentResponse,
    InvoiceResponse,
    InvoiceItemResponse
} from "../types"
import type {
    CreateInvoiceInput,
    CancelInvoiceInput,
    CreatePaymentInput,
    InvoiceStatus,
} from "../schemas/schema"


export const billingApi = {
    // invoices 
    createInvoice: (data: CreateInvoiceInput, idempotencyKey?: string) =>
    apiClient.post<InvoiceResponse>(
        API_ENDPOINTS.billing.invoices,
        data,
        {
            idempotencyKey,
        }
    ),

    getInvoice: (id: number) =>
        apiClient.get<InvoiceResponse>(
            API_ENDPOINTS.billing.invoice(id)
    ),

    listInvoices: (
        params?: {
            status?: InvoiceStatus;
            page?: number;
            limit?: number;
        }
    ) => apiClient.get<ApiPaginated<InvoiceResponse[]>>(
        API_ENDPOINTS.billing.invoices,
        {
            params
        }
    ),

    listInvoicesByPatient: (
        patientId: number,
        params?: {
            page?: number,
            limit?: number,
        }
    ) =>
        apiClient.get<ApiPaginated<InvoiceResponse[]>>(
            API_ENDPOINTS.billing.invoicesByPatient(patientId),
            {
                params
            }
    ),

    listItemsByInvoice: (invoiceId: number) =>
        apiClient.get<InvoiceItemResponse[]>(
            API_ENDPOINTS.billing.invoiceItems(invoiceId)
    ),

    cancelInvoice: (
        id: number,
        data: CancelInvoiceInput,
        idempotencyKey?: string
    ) =>
        apiClient.patch(
            API_ENDPOINTS.billing.cancelInvoice(id),
            data,
            {
                idempotencyKey,
            }
        ),

    // Payments
    createPayment: (data: CreatePaymentInput, idempotencyKey?: string) =>
        apiClient.post<PaymentResponse>(
            API_ENDPOINTS.billing.payments,
            data,
            {
                idempotencyKey,
            }
        ),

    listPaymentsByPatient: (
        patientId: number,
        params?: {
            page?: number;
            limit?: number;
        }
    ) =>
        apiClient.get<PaymentResponse[]>(
            API_ENDPOINTS.billing.paymentsByPatient(patientId),
            {params}
    ),

    listInvoicePayments: (invoiceId: number) =>
        apiClient.get<PaymentResponse[]>(
        API_ENDPOINTS.billing.invoicePayments(invoiceId)
    ),
}