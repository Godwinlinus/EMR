// apiClient.test.ts
import { apiClient } from "../client";
import { tokenStore } from "../../auth/tokenStorage";
import { authManager } from "../../auth/authManager";
import { ApiError } from "../errors";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("../../auth/tokenStorage", () => ({
    tokenStore: {
        getAccessToken: vi.fn(),
        getRefreshToken: vi.fn(),
        setAccessToken: vi.fn(),
        setRefreshToken: vi.fn(),
        clear: vi.fn(),
    },
}));

vi.mock("../../auth/authManager", () => ({
    authManager: {
        refresh: vi.fn(),
    },
}));

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json", ...headers },
    });
}

beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
    vi.mocked(tokenStore.getAccessToken).mockReturnValue(null);
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
    vi.useRealTimers();
});

describe("basic requests", () => {
    it("sends a GET request to the correct URL", async () => {
        vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ id: 1 }));

        await apiClient.get("/users/1");

        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining("/users/1"),
            expect.objectContaining({ method: "GET" }),
        );
    });

    it("attaches the Authorization header when a token exists", async () => {
        vi.mocked(tokenStore.getAccessToken).mockReturnValue("abc123");
        vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({}));

        await apiClient.get("/users/1");

        const [, init] = vi.mocked(fetch).mock.calls[0];
        const headers = init!.headers as Headers;
        expect(headers.get("Authorization")).toBe("Bearer abc123");
    });

    it("omits the Authorization header when there is no token", async () => {
        vi.mocked(tokenStore.getAccessToken).mockReturnValue(null);
        vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({}));

        await apiClient.get("/users/1");

        const [, init] = vi.mocked(fetch).mock.calls[0];
        const headers = init!.headers as Headers;
        expect(headers.has("Authorization")).toBe(false);
    });

    it("sets Content-Type on POST with a body, but not on GET", async () => {
        vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({}));
        await apiClient.post("/users", { name: "Alice" });

        const [, postInit] = vi.mocked(fetch).mock.calls[0];
        expect((postInit!.headers as Headers).get("Content-Type")).toBe("application/json");

        vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({}));
        await apiClient.get("/users");

        const [, getInit] = vi.mocked(fetch).mock.calls[1];
        expect((getInit!.headers as Headers).has("Content-Type")).toBe(false);
    });

    it("returns undefined for a 204 response without calling .json()", async () => {
        vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 204 }));

        const result = await apiClient.delete("/users/1");
        expect(result).toBeUndefined();
    });
});

describe("GET retries", () => {
    it("retries after a 500 response", async () => {
        vi.useFakeTimers();
        vi.mocked(fetch)
            .mockResolvedValueOnce(jsonResponse({ error: "server error" }, 500))
            .mockResolvedValueOnce(jsonResponse({ error: "server error" }, 500))
            .mockResolvedValueOnce(jsonResponse({ id: 1 }));

        const request = apiClient.get<{ id: number }>("/users/1");
        await vi.runAllTimersAsync();

        await expect(request).resolves.toEqual({ id: 1 });
        expect(fetch).toHaveBeenCalledTimes(3);
    });

    it("retries after a 429 response", async () => {
        vi.useFakeTimers();
        vi.mocked(fetch)
            .mockResolvedValueOnce(jsonResponse({ error: "rate limited" }, 429))
            .mockResolvedValueOnce(jsonResponse({ id: 1 }));

        const request = apiClient.get<{ id: number }>("/users/1");
        await vi.runAllTimersAsync();

        await expect(request).resolves.toEqual({ id: 1 });
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    it("retries after a network failure", async () => {
        vi.useFakeTimers();
        vi.mocked(fetch)
            .mockRejectedValueOnce(new TypeError("Failed to fetch"))
            .mockResolvedValueOnce(jsonResponse({ id: 1 }));

        const request = apiClient.get<{ id: number }>("/users/1");
        await vi.runAllTimersAsync();

        await expect(request).resolves.toEqual({ id: 1 });
        expect(fetch).toHaveBeenCalledTimes(2);
    });
});

describe("authentication refresh", () => {
    it("refreshes the token and retries a request after a 401 response", async () => {
        vi.mocked(tokenStore.getAccessToken)
            .mockReturnValueOnce("expired-token")
            .mockReturnValueOnce("refreshed-token");
        vi.mocked(authManager.refresh).mockResolvedValueOnce(true);
        vi.mocked(fetch)
            .mockResolvedValueOnce(jsonResponse({ error: "unauthorized" }, 401))
            .mockResolvedValueOnce(jsonResponse({ id: 1 }));

        await expect(apiClient.get<{ id: number }>("/users/1")).resolves.toEqual({ id: 1 });

        expect(authManager.refresh).toHaveBeenCalledTimes(1);
        expect(fetch).toHaveBeenCalledTimes(2);
        const [, retryInit] = vi.mocked(fetch).mock.calls[1];
        expect((retryInit!.headers as Headers).get("Authorization")).toBe("Bearer refreshed-token");
    });
});

describe("request metadata", () => {
    it("sets the idempotency key header when provided", async () => {
        vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ id: 1 }));

        await apiClient.post("/users", { name: "Alice" }, { idempotencyKey: "request-123" });

        const [, init] = vi.mocked(fetch).mock.calls[0];
        const headers = init!.headers as Headers;
        expect(headers.get("Idempotency-Key")).toBe("request-123");
    });

    it("sets a request ID header on outgoing requests", async () => {
        vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ id: 1 }));

        await apiClient.get("/users/1");

        const [, init] = vi.mocked(fetch).mock.calls[0];
        const requestId = (init!.headers as Headers).get("X-Request-ID");
        expect(requestId).toBeTruthy();
    });

    it("serializes defined query parameters and omits undefined values", async () => {
        vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ items: [] }));

        await apiClient.get("/users", {
            params: { page: 2, search: "Alice Smith", unused: undefined },
        });

        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining("/users?page=2&search=Alice+Smith"),
            expect.anything(),
        );
    });
});

describe("timeouts", () => {
    it("returns a 408 ApiError when a request exceeds its timeout", async () => {
        vi.useFakeTimers();
        vi.mocked(fetch).mockImplementation((_input, init) =>
            new Promise((_resolve, reject) => {
                init?.signal?.addEventListener("abort", () => {
                    reject(new DOMException("The operation was aborted", "AbortError"));
                });
            }),
        );

        const request = apiClient.get("/users/1", { timeout: 100, retry: false });
        const result = request.then(
            () => undefined,
            (error: unknown) => error,
        );
        await vi.advanceTimersByTimeAsync(100);

        const error = await result;
        expect(error).toBeInstanceOf(ApiError);
        expect(error).toMatchObject({
            message: "Request timed out",
            status: 408,
        });
        expect(fetch).toHaveBeenCalledTimes(1);
    });
});