export type Priority =
    | "routine"
    | "urgent";

export type OrderStatus =
    | "sample_collected"
    | "in_progress"
    | "completed"
    | "cancelled";

export type AbnormalFlag =
    | "normal"
    | "abnormal"
    | "critical";

export interface CreateOrderInput {
    patient_id: number;
    encounter_id: number;
    provider_id: number;
    test_name: string;
    test_code?: string;
    priority?: Priority;
    notes?: string;
}

export interface OrderStatusInput {
    status: OrderStatus;
    reason?: string;
}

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

export interface CreateResultInput {
    lab_order_id: number;
    result_value: string;
    unit?: string;
    reference_range?: string;
    abnormal_flag?: AbnormalFlag;
    notes?: string;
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