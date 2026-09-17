import { describe, expect, it, vi, beforeEach } from "vitest";

import { patientsApi } from "./patients.api";
import { apiClient } from "@/lib/api/client";
import type { Response } from "../types";
import type { UpdateInput } from "../schemas/schema";
import type { ArchiveInput } from "../schemas/schema";
import type { CreateInput } from "../schemas/schema";

vi.mock("@/lib/api/client", () => ({
    apiClient: {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        patch: vi.fn(),
    },
}));

describe("patientsApi", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("searches patients with query parameters", async () => {
        const response = {
            data: [],
            meta: {
                page: 1,
                limit: 25,
                total: 0,
                total_pages: 0,
            },
        };

        vi.mocked(apiClient.get).mockResolvedValue(response);

        const params = {
            search: "John",
            include_archived: false,
            page: 1,
            limit: 25,
        };

        const result = await patientsApi.search(params);

        expect(apiClient.get).toHaveBeenCalledWith(
            "/patients",
            { params },
        );

        expect(result).toEqual(response);
    });

    it("gets a patient by id", async () => {
        const patient = {
            id: 123,
            patient_number: "PT-00123",
            first_name: "John",
            middle_name: null,
            last_name: "Doe",
        } as Response;

        vi.mocked(apiClient.get).mockResolvedValue(patient);

        const result = await patientsApi.get(123);

        expect(apiClient.get).toHaveBeenCalledWith("/patients/123");
        expect(result).toEqual(patient);
    });

    it("updates a patient", async () => {
        const data: UpdateInput = {
            phone: "08012345678",
            occupation: "Doctor",
        };

        const patient = {
            id: 123,
            patient_number: "PT-00123",
            first_name: "John",
            last_name: "Doe",
        } as Response;

        vi.mocked(apiClient.put).mockResolvedValue(patient);

        const result = await patientsApi.update(123, data);

        expect(apiClient.put).toHaveBeenCalledWith(
            "/patients/123",
            data,
            { idempotencyKey: undefined },
        );

        expect(result).toEqual(patient);
    });

    it("creates a patient", async () => {
        const data = { first_name: "Jane", last_name: "Doe" } as CreateInput;
        const patient = { id: 456, ...data } as Response;

        vi.mocked(apiClient.post).mockResolvedValue(patient);

        const result = await patientsApi.create(data, "idem-key-123");

        expect(apiClient.post).toHaveBeenCalledWith(
            "/patients",
            data,
            { idempotencyKey: "idem-key-123" },
        );

        expect(result).toEqual(patient);
    });

    it("archives a patient", async () => {
        const data = { reason: "duplicate record" } as ArchiveInput;

        vi.mocked(apiClient.patch).mockResolvedValue(undefined);

        await patientsApi.archive(123, data);

        expect(apiClient.patch).toHaveBeenCalledWith(
            "/patients/123/archive", // adjust to match your real endpoint path
            data,
            { idempotencyKey: undefined },
        );
    });
});