import { API_CONFIG } from "./config";
import { ApiError } from "./errors";
import { tokenStorage } from "../auth/tokenStorage";
import type { 
    ApiEnvelope, 
    AuthTokens, 
    QueryParams,
} from "../../types/api";
import type { PaginationMeta } from "../../types/pagination";

type RequestOptions = RequestInit & {
    timeout?: number;
    skipAuthRefresh?: boolean;
    params?: QueryParams;
    includeMeta?: boolean;
};


class ApiClient {
    private readonly baseUrl: string;
    private readonly defaultTimeout: number;
    private refreshPromise: Promise<boolean> | null = null;

    constructor(baseUrl: string, defaultTimeout: number) {
        this.baseUrl = baseUrl.replace(/\/$/, "");
        this.defaultTimeout = defaultTimeout;
    }
    
    private getAuthToken(): string | null {
        return tokenStorage.getAccessToken();
    }

    private buildUrl(
        endpoint: string,
        params?: QueryParams,
    ): string {
        const url = new URL(
            `${this.baseUrl}/${endpoint.replace(/^\//, "")}`,
        );
        
        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined) {
                    url.searchParams.set(key, String(value));
                }
            });
        }
        return url.toString();
    }

    private isAuthEndpoint(endpoint: string): boolean {
        return /^\/?auth\/(login|refresh|logout)(\/|$)/.test(endpoint);
    }

    private async refreshAccessToken(): Promise<boolean> {
        if (this.refreshPromise) {
            return this.refreshPromise;
        }

        this.refreshPromise = this.performRefresh().finally(() => {
            this.refreshPromise = null;
        });

        return this.refreshPromise;
    }

    private async performRefresh(): Promise<boolean> {
        const refreshToken = tokenStorage.getRefreshToken();

        if (!refreshToken) {
            tokenStorage.clear();
            return false;
        }

        const controller = new AbortController();
        const timeoutId = window.setTimeout(
            () => controller.abort(),
            this.defaultTimeout,
        );

        try {
            const response = await fetch(
                this.buildUrl("/auth/refresh"),
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        refresh_token: refreshToken,
                    }),
                    signal: controller.signal,
                },
            );

            if (!response.ok) {
                tokenStorage.clear();
                return false;
            }

            const payload = await response.json() as ApiEnvelope<AuthTokens>;
            const tokens = payload.data;

            if (!tokens?.access_token) {
                tokenStorage.clear();
                return false;
            }

            tokenStorage.setTokens(tokens);
            return true;
        } catch {
            tokenStorage.clear();
            return false;
        } finally {
            window.clearTimeout(timeoutId);
        }
    }

    private async request<T>(
        endpoint: string,
        options: RequestOptions = {},
    ): Promise<T> {
        const {
            timeout = this.defaultTimeout,
            skipAuthRefresh = false,
            headers,
            body,
            params,
            ...requestInit
        } = options;

        const controller = new AbortController();
        const timeoutId = window.setTimeout(
            () => controller.abort(),
            timeout,
        );

        const requestHeaders = new Headers(headers);
        const token = this.getAuthToken();

        if (token) {
            requestHeaders.set("Authorization", `Bearer ${token}`);
        }

        if (body && !(body instanceof FormData)) {
            requestHeaders.set("Content-Type", "application/json");
        }

        try {
            const response = await fetch(this.buildUrl(endpoint, params), {
                ...requestInit,
                headers: requestHeaders,
                body,
                signal: controller.signal,
            });

            const canRefresh =
                response.status === 401 &&
                !skipAuthRefresh &&
                !this.isAuthEndpoint(endpoint);

            if (canRefresh) {
                const refreshed = await this.refreshAccessToken();

                if (refreshed) {
                    return this.request<T>(endpoint, {
                        ...options,
                        skipAuthRefresh: true,
                    });
                }
            }

            if (!response.ok) {
                throw await ApiError.fromResponse(response);
            }

            if (response.status === 204) {
                return undefined as T;
            }

            const contentType =
                response.headers.get("content-type") ?? "";

            if (!contentType.includes("application/json")) {
                return (await response.text()) as T;
            }

            const payload = await response.json() as ApiEnvelope<T>;

            if (
                typeof payload === "object" &&
                payload !== null &&
                "success" in payload
            ) {
                if (requestInit.includeMeta) {
                    return {
                        data: payload.data as T,
                        meta: payload.meta as PaginationMeta,
                    } as T;
                }

                return payload.data as T;
            }

            return payload as T;
        } catch (error) {
            if (error instanceof ApiError) {
                throw error;
            }

            if (
                error instanceof DOMException &&
                error.name === "AbortError"
            ) {
                throw new ApiError("Request timed out", 408);
            }

            throw new ApiError(
                "Unable to connect to the server. Please try again",
                0,
                "NETWORK_ERROR",
                error,
            );
        } finally {
            window.clearTimeout(timeoutId);
        }
    }

    get<T>(endpoint: string, options?: RequestOptions) {
        return this.request<T>(endpoint, {
            ...options,
            method: "GET",
        });
    }

    post<T>(
        endpoint: string,
        data?: unknown,
        options?: RequestOptions,
    ) {
        return this.request<T>(endpoint, {
            ...options,
            method: "POST",
            body: data === undefined
                ? undefined
                : JSON.stringify(data),
        });
    }

    put<T>(
        endpoint: string,
        data?: unknown,
        options?: RequestOptions,
    ) {
        return this.request<T>(endpoint, {
            ...options,
            method: "PUT",
            body: data === undefined
                ? undefined
                : JSON.stringify(data),
        });
    }

    patch<T>(
        endpoint: string,
        data?: unknown,
        options?: RequestOptions,
    ) {
        return this.request<T>(endpoint, {
            ...options,
            method: "PATCH",
            body: data === undefined
                ? undefined
                : JSON.stringify(data),
        });
    }

    delete<T>(
        endpoint: string,
        options?: RequestOptions,
    ) {
        return this.request<T>(endpoint, {
            ...options,
            method: "DELETE",
        });
    }
}

export const apiClient = new ApiClient(
    API_CONFIG.baseUrl,
    API_CONFIG.timeout,
);