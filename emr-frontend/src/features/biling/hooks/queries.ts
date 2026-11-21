import {
    useQuery,
} from "@tanstack/react-query";
import { billingApi } from "../api/billing.api";
import { billingKeys } from "./mutations";
import type { InvoiceStatus } from "../schemas/schema";

// invoice queries 
export function useInvoice(id: number, options?: { enabled?: boolean }) {
    return useQuery({
        queryKey: billingKeys.invoice(id),
        queryFn: () => billingApi.getInvoice(id),
        enabled: options?.enabled ?? Boolean(id),
    });
}

export function userListInvoices( 
    params?: {
        status?: InvoiceStatus;
        page?: number;
        limit?: number;
    }
) {
    return useQuery ({
        queryKey: billingKeys.listInvoices( params ),
        queryFn: () => billingApi.listInvoices ( params ),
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
