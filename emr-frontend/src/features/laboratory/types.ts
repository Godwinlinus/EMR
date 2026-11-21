import type { Priority, OrderStatus, AbnormalFlag } from "./schemas/schema";
export interface OrderResponse {
    id: number;
    patient_id: number;
    encounter_id: number;
    provider_id: number;
    test_name: string;
    test_code: string | null;
    priority: Priority;
    status: OrderStatus;
    notes: string | null;
    cancellation_reason: string | null;
    created_at: string;
    updated_at: string;
}

export interface ResultResponse {
    id: number;
    lab_order_id: number;
    patient_id: number;
    result_value: string;
    unit: string | null;
    reference_range: string | null;
    abnormal_flag: AbnormalFlag;
    notes: string | null;
    performed_by: number;
    result_date: string;
    created_at: string;
}

export type LabOrdersParams = {
    page?: number;
    limit?: number;
    status?: OrderStatus;
    search?: string;
    priority?: Priority;
    date?: string;
};