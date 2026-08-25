import { apiClient } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints/endpoints";

import type {
    CreateInvoiceInput,
    CancelInvoiceInput,
    CreatePaymentInput,
    PaymentResponse,
    InvoiceResponse,
    InvoiceItemResponse
} from "../types"
import type { ApiPaginated } from "@/types/api";

export const billingApi = {
    // invoices 
    createInvoice: (data: CreateInvoiceInput) =>
    apiClient.post<InvoiceResponse>(
        API_ENDPOINTS.billing.invoices,
        data
    ),

    getInvoice: (id: number) =>
        apiClient.get<InvoiceResponse>(
            API_ENDPOINTS.billing.invoice(id)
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
                params,
                includeMeta: true,
            }
    ),

    listItemsByInvoice: (invoiceId: number) =>
        apiClient.get<InvoiceItemResponse[]>(
            API_ENDPOINTS.billing.invoiceItems(invoiceId)
    ),

    cancelInvoice: (
        id: number,
        data: CancelInvoiceInput
    ) =>
        apiClient.patch(
            API_ENDPOINTS.billing.cancelInvoice(id),
            data
    ),

    // Payments
    createPayment: (data: CreatePaymentInput) =>
        apiClient.post<PaymentResponse>(
            API_ENDPOINTS.billing.payments,
            data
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

    listPaymentByInvoice: (id: number) => 
        apiClient.get<InvoiceResponse>(
            API_ENDPOINTS.billing.paymentsByInvoice(id)
    ),

    listInvoicePayments: (invoiceId: number) =>
        apiClient.get<PaymentResponse[]>(
        API_ENDPOINTS.billing.invoicePayments(invoiceId)
    ),
}