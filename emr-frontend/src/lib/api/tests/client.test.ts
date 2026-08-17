import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "../client";

describe("ApiClient", () => {
    beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
        });

    it("throws ApiError when the request times out", async () => {
        vi.useFakeTimers();

        try {
            const fetchMock = vi.spyOn(globalThis, "fetch");

            fetchMock.mockImplementation(
            (_input, options) =>
                new Promise<Response>((resolve, reject) => {
                    options?.signal?.addEventListener("abort", () => {
                        reject(
                            new DOMException(
                                "The operation was aborted",
                                "AbortError",
                            ),
                        );
                    });
                }),
            );

            const request = apiClient.get("/patients", {
                timeout: 1000,
            });

            const assertion = expect(request).rejects.toMatchObject({
                message: "Request timed out",
                status: 408,
            });

            await vi.advanceTimersByTimeAsync(1000);

            await assertion;
        } finally {
            vi.useRealTimers();
        }
    });
});