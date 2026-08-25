export interface ApiErrorResponse {
    success: false;
    message: string;
    errors?: Record<string, string>;
}

export class ApiError extends Error {
    readonly status: number;
    readonly code?: string;
    readonly details?: unknown;

    constructor(
        message: string,
        status: number,
        code?: string,
        details?: unknown,
    ) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
        this.details = details;
    }

    get isUnauthorized(): boolean {
        return this.status === 401;
    }

    get isForbidden(): boolean {
        return this.status === 403;
    }

    get isValidationError(): boolean {
        return this.status === 400 || this.code === "VALIDATION_ERROR";
    }

    static async fromResponse(response: Response): Promise<ApiError> {
        let payload: unknown;

        try {
            payload = await response.json();
        } catch {
            payload = undefined;
        }

        const body = isRecord(payload) ? payload : {};

        const message =
            typeof body.message === "string"
                ? body.message
                : response.statusText || "Request failed";

        const code =
            typeof body.code === "string"
                ? body.code
                : undefined;

        const details = body.details ?? body.data;

        return new ApiError(
            message,
            response.status,
            code,
            details,
        );
    }
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}