import type { InvoiceStatus, PaymentMethod } from "./schemas/schema";
export interface InvoiceItemResponse {
    id: number;
    invoice_id: number;
    description: string;
    quantity: number;
    unit_price: number;
    amount: number;
}

export interface InvoiceResponse {
    id: number;
    patient_id: number;
    encounter_id: number | null;
    status: InvoiceStatus;
    total_amount: number;
    amount_paid: number;
    notes: string | null;
    cancellation_reason: string | null;
    created_at: string;
    updated_at: string;
}

export interface PaymentResponse {
    id: number;
    invoice_id: number;
    patient_id: number;
    amount: number;
    method: PaymentMethod;
    reference: string | null;
    received_by: number;
    received_at: string;
}

export type InvoiceParams = {
    page?: number;
    limit?: number;
    status?: InvoiceStatus;
    search?: string;
    date?: string;
};