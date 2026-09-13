import { describe, expect, it } from "vitest";
import { ApiError } from "../errors";

describe("ApiError", () => {
    it("creates an API error with the correct properties", () => {
        const error = new ApiError("Patient not found", 404);

        expect(error).toBeInstanceOf(Error);
        expect(error).toBeInstanceOf(ApiError);

        expect(error.name).toBe("ApiError");
        expect(error.message).toBe("Patient not found");
        expect(error.status).toBe(404);
    });

    it("carries field-level validation errors", () => {
        const error = new ApiError("Validation failed", 400, {
            phone: "required",
        });

        expect(error.status).toBe(400);
        expect(error.fields).toEqual({ phone: "required" });
    });

    it("isValidationError is true only for 400", () => {
        const validationError = new ApiError("Validation failed", 400);
        const notFoundError = new ApiError("Not found", 404);

        expect(validationError.isValidationError).toBe(true);
        expect(notFoundError.isValidationError).toBe(false);
    });

    it("isUnauthorized and isForbidden reflect status", () => {
        expect(new ApiError("", 401).isUnauthorized).toBe(true);
        expect(new ApiError("", 403).isForbidden).toBe(true);
        expect(new ApiError("", 401).isForbidden).toBe(false);
    });
});