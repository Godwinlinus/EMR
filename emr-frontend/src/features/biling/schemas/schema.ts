import { z } from "zod";

// Invoice status
export const invoiceStatusSchema = z.enum([
    "unpaid",
    "partially_paid",
    "paid",
    "cancelled",
]);

export type InvoiceStatus = z.infer<typeof invoiceStatusSchema>;

// Payment method
export const paymentMethodSchema = z.enum([
    "cash",
    "card",
    "transfer",
    "hmo",
    "other",
]);

export type PaymentMethod = z.infer<typeof paymentMethodSchema>;

// Invoice item input
export const invoiceItemInputSchema = z.object({
    description: z
        .string()
        .trim()
        .min(1, "Description is required"),

    quantity: z
        .number()
        .positive("Quantity must be greater than 0")
        .optional(),

    unit_price: z
        .number()
        .nonnegative("Unit price cannot be negative"),
});

export type InvoiceItemInput = z.infer<typeof invoiceItemInputSchema>;

// Create invoice
export const createInvoiceSchema = z.object({
    patient_id: z
        .number()
        .int("Patient ID must be a whole number")
        .positive("Patient ID must be greater than 0"),

    encounter_id: z
        .number()
        .int("Encounter ID must be a whole number")
        .positive("Encounter ID must be greater than 0")
        .optional(),

    notes: z
        .string()
        .trim()
        .max(1000, "Notes cannot exceed 1000 characters")
        .optional(),

    items: z
        .array(invoiceItemInputSchema)
        .min(1, "At least one invoice item is required"),
});

export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>;

// Cancel invoice
export const cancelInvoiceSchema = z.object({
    reason: z
        .string()
        .trim()
        .min(1, "Cancellation reason is required")
        .max(500, "Cancellation reason cannot exceed 500 characters"),
});

export type CancelInvoiceInput = z.infer<typeof cancelInvoiceSchema>;

// Create payment
export const createPaymentSchema = z.object({
    invoice_id: z
        .number()
        .int("Invoice ID must be a whole number")
        .positive("Invoice ID must be greater than 0"),

    amount: z
        .number()
        .positive("Payment amount must be greater than 0"),

    method: paymentMethodSchema.optional(),

    reference: z
        .string()
        .trim()
        .max(100, "Reference cannot exceed 100 characters")
        .optional(),
});

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;