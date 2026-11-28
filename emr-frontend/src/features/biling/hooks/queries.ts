import {
    useQueries,
    useQuery,
} from "@tanstack/react-query";
import { billingApi } from "../api/billing.api";
import { billingKeys } from "./mutations";
import { SUMMARY_STATUSES } from "../constants/summaryStatuses";
import type { InvoiceParams } from "../types";

// invoice queries 
export function useInvoice(id: number, options?: { enabled?: boolean }) {
    return useQuery({
        queryKey: billingKeys.invoice(id),
        queryFn: () => billingApi.getInvoice(id),
        enabled: options?.enabled ?? Boolean(id),
    });
}

export function useListInvoices( 
    params?: InvoiceParams
) {
    return useQuery ({
        queryKey: billingKeys.listInvoices( params ),
        queryFn: () => billingApi.listInvoices ( params ),
    });
}

export function useInvoiceCount() {
    return useQueries({
        queries: [undefined, ...SUMMARY_STATUSES].map((status) => ({
            queryKey: billingKeys.listInvoices({ status, limit: 1 }),
            queryFn: () => billingApi.listInvoices({ status, limit: 1 }),
        })),
        combine: (results) => ({
            total: results[0].data?.meta.total,
            unpaid: results[1].data?.meta.total,
            partiallyPaid: results[2].data?.meta.total,
            paid: results[3].data?.meta.total,
            cancelled: results[4].data?.meta.total,
        }),
    });
}

export function useInvoicesByPatient(
    patientId: number,
    params?: { page?: number; limit?: number },
    options?: { enabled?: boolean }
) {
    return useQuery({
        queryKey: billingKeys.invoicesByPatient(patientId, params),
        queryFn: () => billingApi.listInvoicesByPatient(patientId, params),
        enabled: options?.enabled ?? Boolean(patientId),
    });
}

export function useInvoiceItems(
    invoiceId: number,
    options?: { enabled?: boolean }
) {
    return useQuery({
        queryKey: billingKeys.invoiceItems(invoiceId),
        queryFn: () => billingApi.listItemsByInvoice(invoiceId),
        enabled: options?.enabled ?? Boolean(invoiceId),
    });
}

// payment queries 
export function usePaymentsByPatient(
    patientId: number,
    params?: { page?: number; limit?: number },
    options?: { enabled?: boolean }
) {
    return useQuery({
        queryKey: billingKeys.paymentsByPatient(patientId, params),
        queryFn: () => billingApi.listPaymentsByPatient(patientId, params),
        enabled: options?.enabled ?? Boolean(patientId),
    });
}

export function useInvoicePayments(
    invoiceId: number,
    options?: { enabled?: boolean }
) {
    return useQuery({
        queryKey: billingKeys.invoicePayments(invoiceId),
        queryFn: () => billingApi.listInvoicePayments(invoiceId),
        enabled: options?.enabled ?? Boolean(invoiceId),
    });
}
