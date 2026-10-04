export interface ApiErrorResponse {
    success: false;
    message: string;
    errors?: Record<string, string>;
    data?: unknown; // present for ConflictWithData-style responses (e.g. duplicate candidates)
}

export class ApiError extends Error {
    readonly status: number;

    /** Field name -> message, from the backend's validation `errors` object
     *  (apperrors.Validation("validation failed", fields) on the Go side).
     *  Use this to map errors back onto React Hook Form fields via
     *  form.setError(field, { message }). */
    readonly fields?: Record<string, string>;

    /** Set by the API client after construction, from the X-Request-ID
     *  response header — attach to any error report so a bug can be traced
     *  to the matching backend log line. */
    requestId?: string;

    readonly cause?: unknown;
    readonly data?: unknown;

    constructor(
        message: string,
        status: number,
        fields?: Record<string, string>,
        cause?: unknown,
        data?: unknown,
    ) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.fields = fields;
        this.cause = cause;
        this.data = data;

        Object.setPrototypeOf(this, ApiError.prototype);
    }

    get isUnauthorized(): boolean {
        return this.status === 401;
    }

    get isForbidden(): boolean {
        return this.status === 403;
    }

    get isValidationError(): boolean {
        return this.status === 400;
    }

    get isConflict(): boolean { 
        return this.status === 409; 
    }

    static async fromResponse(response: Response): Promise<ApiError> {
        let message = `Request failed with status ${response.status}`;
        let fields: Record<string, string> | undefined;
        let data: unknown;

        try {
            const body: unknown = await response.json();
            if (isRecord(body)) {
                if (typeof body.message === "string") message = body.message;
                if (isRecord(body.errors)) {
                    fields = body.errors as Record<string, string>;
                }
                if ("data" in body) data = body.data;
            }
        } catch {
            // Not JSON, or empty body — fall back to the generic message.
        }

        return new ApiError(message, response.status, fields, data);
    }
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}