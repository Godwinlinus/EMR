import type { PaginationMeta } from "./pagination";

export type QueryParams = Record<
    string,
    string | number | boolean | undefined
>;

export interface AuthTokens {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
}


export interface ApiErrorResponse {
    success: false;
    message: string;
    code?: string;
    details?: unknown;
}

export interface ApiEnvelope<T> {
    success: boolean;
    message?: string;
    data?: T;
    meta?: PaginationMeta;
}

export interface ApiPaginated<T> {
    data: T;
    meta: PaginationMeta;
}

export interface ApiSuccess<T> {
    success: true;
    message: string;
    data: T;
    meta?: PaginationMeta;
}

export type LoginResponse = ApiSuccess<AuthTokens>;