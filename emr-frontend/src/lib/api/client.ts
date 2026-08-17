import { API_CONFIG } from "./config";
import { ApiError, type ApiErrorResponse } from "./errors";

type RequestOptions = RequestInit & {
    timeout?: number;
};

class ApiClient {
    private readonly baseurl: string;
    private readonly defaultTimeout: number;

    constructor(baseurl: string, defaultTimeout: number) {
        this.baseurl = baseurl;
        this.defaultTimeout = defaultTimeout;
    }

    private getAuthToken(): string | null {
        // Implement your logic to retrieve the auth token from storage or context
        return localStorage.getItem("accessToken");
    }

    private async request<T>(
        endpoint: string,
        options: RequestOptions = {},
    ): Promise<T> {
        const {
            timeout = this.defaultTimeout,
            headers,
            body,
            ...rest  
        } = options;

        const controller = new AbortController();

        const timeoutId = window.setTimeout(() => {
            controller.abort();
        }, timeout);

        const token = this.getAuthToken();

        const requestHeaders = new Headers(headers);

        if (!requestHeaders.has("Content-Type") && body) {
            requestHeaders.set("Content-Type", "application/json");
        }

        if (token) {
            requestHeaders.set("Authorization", `Bearer ${token}`);
        }

        try {
            const response = await fetch(`${this.baseurl}${endpoint}`, {
                ...rest,
                headers: requestHeaders,
                body,
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                let errorResponse: ApiErrorResponse | null = null;
                try {
                    errorResponse = await response.json();
                } catch (e) {
                    // If parsing fails, we can ignore it and throw a generic error
                }
                throw new ApiError(
                    errorResponse?.message ?? "an unexpected error occured",
                    response.status,
                    errorResponse?.code,
                    errorResponse?.details,
                );
            }
            
            if (response.status === 204) {
                return undefined as T; // Return null for No Content responses
            }

            const contentType = response.headers.get("Content-Type");

            if (contentType?.includes("application/json")) {
                return (await response.json()) as T;
            }

            return (await response.text()) as T;
        } catch (error) {
            clearTimeout(timeoutId);
            
            if (error instanceof ApiError) {
            throw error;
            }

            if (error instanceof DOMException && error.name === "AbortError") {
                throw new ApiError(
                    "Request timed out", 
                    408);
            }


        }

        throw new ApiError(
            "Unable to connect to the server. Please try again", 
            0,
        ); 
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
            body: data !== undefined ? JSON.stringify(data) : undefined,
        });
    }

    put<T>(
        endpoitn: string,
        data?: unknown,
        options?: RequestOptions,
    ) {
        return this.request<T>(endpoitn, { 
            ...options, 
            method: "PUT", 
            body: data !== undefined ? JSON.stringify(data) : undefined,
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
            body: data !== undefined ? JSON.stringify(data) : undefined,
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
    API_CONFIG.timeout
);