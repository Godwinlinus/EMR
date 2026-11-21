import {
    useQueryClient,
} from "@tanstack/react-query";
import { billingApi } from "../api/billing.api"; 
import type { CreateInvoiceInput, CancelInvoiceInput, CreatePaymentInput, InvoiceStatus } from "../schemas/schema";
import { useMutationWithIdempotency } from "@/hooks/useMutationWithIdempotency";

export const billingKeys = {
    all: ["billing"] as const,

    invoices: () => [...billingKeys.all, "invoices"] as const,
    listInvoices: ( params?: {
        status?: InvoiceStatus;
        page?: number;
        limit?: number;
    }) => [...billingKeys.all, "listInvoices", params],
    invoice: (id: number) => [...billingKeys.invoices(), "detail", id] as const,
    invoicesByPatient: (
            patientId: number,
            params?: { page?: number; limit?: number }
        ) => [...billingKeys.invoices(), "by-patient", patientId, params] as const,
    invoiceItems: (invoiceId: number) =>
        [...billingKeys.invoices(), "items", invoiceId] as const,

    payments: () => [...billingKeys.all, "payments"] as const,
    paymentsByPatient: (
            patientId: number,
            params?: { page?: number; limit?: number }
        ) => [...billingKeys.payments(), "by-patient", patientId, params] as const,
    invoicePayments: (invoiceId: number) =>
        [...billingKeys.payments(), "by-invoice", invoiceId] as const,
};

// invoice mutations 
export function useCreateInvoice() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: (data: CreateInvoiceInput, idempotencyKey?: string) => billingApi.createInvoice(data, idempotencyKey),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: billingKeys.invoices() });
        },
    });
}

export function useCancelInvoice() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
            mutationFn: ({ id, data, idempotencyKey }: { id: number; data: CancelInvoiceInput; idempotencyKey?: string }) =>
                billingApi.cancelInvoice(id, data, idempotencyKey),
            onSuccess: (_result, variables) => {
                queryClient.invalidateQueries({
                queryKey: billingKeys.invoice(variables.id),
            });
        },
    });
}

// payment mutations
export function useCreatePayment() {
    const queryClient = useQueryClient();

    return useMutationWithIdempotency({
        mutationFn: (data: CreatePaymentInput) => billingApi.createPayment(data),
        onSuccess: (_result, variables) => {
        queryClient.invalidateQueries({ queryKey: billingKeys.payments() });
        // A new payment likely changes invoice status/balance too.
        if ("invoiceId" in variables && typeof variables.invoiceId === "number") {
            queryClient.invalidateQueries({
            queryKey: billingKeys.invoice(variables.invoiceId),
            });
        }
        },
    });
}