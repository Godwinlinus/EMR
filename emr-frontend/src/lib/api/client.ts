import type { QueryParams } from "@/types/api";
import { API_CONFIG } from "./config";
import { tokenStore } from "../auth/tokenStorage";
import { authManager } from "../auth/authManager";
import { ApiError } from "./errors";

const MAX_RETRIES = 2;
const RETRY_BASE_DELAY_MS = 300;

const REQUEST_ID_HEADER = "X-Request-ID";
const IDEMPOTENCY_KEY_HEADER = "Idempotency-Key";

type ApiRequestOptions = Omit<RequestInit, "method" | "body" | "signal"> & {
    params?: QueryParams;
    skipAuthRefresh?: boolean;
    timeout?: number;
    signal?: AbortSignal;
    retry?: boolean;
    idempotencyKey?: string;
};

// What request() itself accepts — same as above, plus method/body,
// since the public wrappers set those internally before calling in.
type InternalRequestOptions = ApiRequestOptions & Pick<RequestInit, "method" | "body">;

// modules 
const DEFAULT_HEADERS = {
    Accept: "application/json",
} as const;

function combineSignals(signals: AbortSignal[]): AbortSignal {
    if (typeof AbortSignal !== "undefined" && "any" in AbortSignal) {
        return (AbortSignal as any).any(signals);
    }
    // Manual fallback for engines without AbortSignal.any (Safari < 17.4)
    const controller = new AbortController();
    for (const signal of signals) {
        if (signal.aborted) {
            controller.abort(signal.reason);
            break;
        }
        signal.addEventListener("abort", () => controller.abort(signal.reason), { once: true });
    }
    return controller.signal;
}

function generateId(): string {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
        return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function isRetryableMethod(method: string | undefined): boolean {
      // GET is idempotent by nature — safe to retry automatically. Every
    // other method requires the caller to explicitly opt in via `retry: true`,
    // since retrying a write is only safe if it's paired with something
    // like an idempotency key.
    return !method || method === "GET";
}

function isRetryableStatus(status: number): boolean {
    // Retry on server errors and rate limiting only. Never retry a 4xx
    // client error (400/404/etc.) — that just repeats the same failure.
    return status >= 500 || status === 429;
}

function delay(ms: number): Promise<void> {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
}
class ApiClient {
    private readonly baseUrl: string;
    private readonly defaultTimeout: number;
    private refreshPromise: Promise<boolean> | null = null;

    constructor(baseUrl: string, defaultTimeout: number) {
        this.baseUrl = baseUrl.replace(/\/$/, "");
        this.defaultTimeout = defaultTimeout;
    }

    private buildUrl(endpoint: string, params?: QueryParams): string {
        const url = new URL(`${this.baseUrl}/${endpoint.replace(/^\//, "")}`);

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

    // Dedups concurrent refreshes within this tab: several requests
    // 401ing around the same moment share one refresh call instead of
    // each firing their own (which, combined with token rotation, would
    // cause exactly the race we discussed — second caller's refresh
    // token already revoked by the first).

    private async refreshAccessToken(): Promise<boolean> {
        if (!this.refreshPromise) {
            this.refreshPromise = authManager.refresh().finally(() => {
                this.refreshPromise = null;
            });
        }
        return this.refreshPromise;
    }

    private async request<T>(
        endpoint: string,
        options: InternalRequestOptions = {},
        attempt = 0,
    ): Promise<T> {
        const { 
            headers, 
            body, 
            params, 
            skipAuthRefresh = false, 
            timeout = this.defaultTimeout, 
            signal: externalSignal, 
            retry,
            idempotencyKey,
            ...requestInit 
        } = options;

        const timeoutController = new AbortController();
        const timeoutId = window.setTimeout(() => timeoutController.abort(), timeout);


        const signal = externalSignal
            ? combineSignals([externalSignal, timeoutController.signal])
            : timeoutController.signal;
            
        const requestHeaders = new Headers(DEFAULT_HEADERS);
        if (headers) {
            new Headers(headers).forEach((value, key)  => requestHeaders.set(key, value));
        }

        // injection of auth token. auth tokens are atached to outgoing requests
        const token = tokenStore.getAccessToken();
        if (token) {
            requestHeaders.set("Authorization", `Bearer ${token}`);
        }
        
        if (body && !(body instanceof FormData)) {
            requestHeaders.set("Content-Type", "application/json");
        }

        if (idempotencyKey) {
            requestHeaders.set(IDEMPOTENCY_KEY_HEADER, idempotencyKey);
        }

        const requestId = generateId();
        requestHeaders.set(REQUEST_ID_HEADER, requestId);

        try {
            const response = await fetch(this.buildUrl(endpoint, params), {
                ...requestInit,
                headers: requestHeaders,
                body,
                signal,
            });

            const canRefresh =
                response.status === 401 && !skipAuthRefresh && !this.isAuthEndpoint(endpoint);

            if (canRefresh) {
                const refreshed = await this.refreshAccessToken();
                if (refreshed) {
                    return this.request<T>(endpoint, { ...options, skipAuthRefresh: true }, attempt);
                }
                // Refresh failed — authManager has already cleared tokens.
                // Fall through and let the original 401 surface as an error.
            }
        
            if (!response.ok) {
                const error = await ApiError.fromResponse(response);
                // Prefer the ID the backend echoed back (confirms it actually
                // received and processed this request); fall back to our own
                // in the rare case the response header is missing.
                error.requestId = response.headers.get(REQUEST_ID_HEADER) ?? requestId;
                const shouldRetry =
                    (retry ?? isRetryableMethod(requestInit.method)) &&
                    isRetryableStatus(response.status) &&
                    attempt < MAX_RETRIES;

                if (shouldRetry) {
                    await delay(RETRY_BASE_DELAY_MS * 2 ** attempt);
                    return this.request<T>(endpoint, options, attempt + 1);
                }
                throw error;
            }

            if (response.status === 204) {
                return undefined as T;
            }

            const payload = await response.json();

            // Your backend wraps every response in { success, message, data } —
            // unwrap it here, once, so every API file can type its calls as the
            // plain resource shape (Admission, Patient, etc.) instead of needing
            // to know about or manually unwrap the envelope itself.
            if (payload && typeof payload === "object" && "success" in payload && "data" in payload) {
                // Paginated envelope: { success, message, data, meta } — keep data
                // and meta together so callers typed as ApiPaginated<T> still work.
                if ("meta" in payload) {
                    return { data: payload.data, meta: payload.meta } as T;
                }
                // Plain envelope: { success, message, data } — just the resource.
                return payload.data as T;
            }

            // Fallback for any endpoint that doesn't follow the envelope — shouldn't
            // normally happen given your backend's consistent response.OK() helper,
            // but avoids silently breaking something unexpected.
            return payload as T;

        } catch (error) {
            if (error instanceof ApiError) throw error;
            if (error instanceof DOMException && error.name === "AbortError") {
                // Distinguish "the caller cancelled it" (e.g. React Query
                // unmounted/refetched — not a real error) from "it genuinely
                // timed out" — the two need different handling upstream.
                if (externalSignal?.aborted && !timeoutController.signal.aborted) {
                    throw error;
                }
                throw new ApiError("Request timed out", 408);
            }

            // Genuine network failure (offline, DNS, connection refused) —
            // not an AbortError, not an ApiError from a response we got.
            const shouldRetry =
                (retry ?? isRetryableMethod(requestInit.method)) && attempt < MAX_RETRIES;

            if (shouldRetry) {
                await delay(RETRY_BASE_DELAY_MS * 2 ** attempt);
                return this.request<T>(endpoint, options, attempt + 1);
            }

            throw new ApiError("Unable to connect to the server. Please try again", 0, undefined, error);
        } finally {
            window.clearTimeout(timeoutId);
        }
    }

    get<T>(endpoint: string, options?: ApiRequestOptions) {
        return this.request<T>(endpoint, { 
            ...options, 
            method: "GET" 
        });
    }

    post<T>(endpoint: string, data?: unknown, options?: ApiRequestOptions) {
        return this.request<T>(endpoint, {
            ...options,
            method: "POST",
            body: data === undefined ? undefined : JSON.stringify(data),
        });
    }

    put<T>(endpoint: string, data?: unknown, options?: ApiRequestOptions) {
        return this.request<T>(endpoint, {
            ...options,
            method: "PUT",
            body: data === undefined ? undefined : JSON.stringify(data),
        });
    }

    patch<T>(endpoint: string, data?: unknown, options?: ApiRequestOptions) {
        return this.request<T>(endpoint, {
            ...options,
            method: "PATCH",
            body: data === undefined ? undefined : JSON.stringify(data),
        });
    }

    delete<T>(endpoint: string, options?: ApiRequestOptions) {
        return this.request<T>(endpoint, { ...options, method: "DELETE" });
    }
}
export const apiClient = new ApiClient(API_CONFIG.baseUrl, API_CONFIG.timeout);