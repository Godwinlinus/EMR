/**
 * Client-side JWT decoding — DECODE ONLY, never verification.
 *
 * The signature is never checked here; that would require the secret,
 * which must never reach the browser. This exists purely to read
 * claims (permissions, roles, expiry) for UX purposes — hiding a button
 * the user isn't allowed to click. Every actual authorization decision
 * still happens server-side via RequirePermission/RequireAuth, exactly
 * as the backend's own comment states. Treat anything read here as
 * advisory, never as a security boundary.
 *
 * FIELD NAMES ARE ASSUMED, NOT CONFIRMED — based on the Go field names
 * (UserID, Username, Roles, Permissions) passed into
 * jwtauth.GenerateAccessToken, guessing snake_case JSON tags. The actual
 * struct tags live in the jwtauth package, which hasn't been reviewed.
 * If claims come back as null/undefined here, this is the first place
 * to check — the real key names may differ (e.g. `sub` instead of
 * `user_id` is a common convention).
 */

export interface DecodedAccessToken {
    user_id: string;
    username: string;
    roles: string[];
    permissions: string[];
    exp: number; // unix seconds
}

export function decodeAccessToken(token: string): DecodedAccessToken | null {
    try {
        const payload = token.split(".")[1];
        if (!payload) return null;

        const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
        const json = atob(base64);
        const claims = JSON.parse(json);

        if (
            typeof claims !== "object" ||
            claims === null ||
            typeof claims.exp !== "number"
        ) {
            return null;
        }

        return claims as DecodedAccessToken;
    } catch {
        // Malformed token — treat as unauthenticated rather than throwing,
        // since a decode failure here shouldn't crash the app.
        return null;
    }
}

export function isExpired(claims: DecodedAccessToken, skewSeconds = 10): boolean {
    return Date.now() / 1000 >= claims.exp - skewSeconds;
}