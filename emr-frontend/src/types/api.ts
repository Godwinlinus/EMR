export interface ApiMeta {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    [key: string]: unknown;
}

export interface ApiErrorDetail {
    field?: string;
    message: string;
    code?: string;
}

export interface ApiSuccessResponse<T> {
    success: true;
    message: string;
    data: T;
    meta?: ApiMeta;
}

export interface ApiFailureResponse {
    success: false;
    message: string;
    code?: string;
    errors?: ApiErrorDetail[];
    details?: unknown;
}

export type ApiResponse<T> =
    | ApiSuccessResponse<T>
    | ApiFailureResponse;