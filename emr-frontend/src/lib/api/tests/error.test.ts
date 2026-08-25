import { describe, expect, it } from "vitest";
import { ApiError } from "../errors";

describe("ApiError", () => {
    it("creates an API error with the correct properties", () => {
        const error = new ApiError(
        "Patient not found",
        404,
        "PATIENT_NOT_FOUND",
        { patientId: "123" },
        );

        expect(error).toBeInstanceOf(Error);
        expect(error).toBeInstanceOf(ApiError);

        expect(error.name).toBe("ApiError");
        expect(error.message).toBe("Patient not found");
        expect(error.status).toBe(404);
        expect(error.code).toBe("PATIENT_NOT_FOUND");
        expect(error.details).toEqual({
        patientId: "123",
        });
    });
});