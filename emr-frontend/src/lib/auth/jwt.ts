// Client-side JWT decoding — DECODE ONLY, never verification.
// The signature is never checked here; that would require the secret,
// which must never reach the browser. This exists purely to read
// claims (permissions, roles, expiry) for UX purposes — hiding a button
// the user isn't allowed to click. Every actual authorization decision
// still happens server-side via RequirePermission/RequireAuth, exactly
// as the backend's own comment states. Treat anything read here as
// advisory, never as a security boundary.
// FIELD NAMES ARE ASSUMED, NOT CONFIRMED — based on the Go field names
// (UserID, Username, Roles, Permissions) passed into
// jwtauth.GenerateAccessToken, guessing snake_case JSON tags. The actual
// struct tags live in the jwtauth package, which hasn't been reviewed.
// If claims come back as null/undefined here, this is the first place
// to check — the real key names may differ (e.g. `sub` instead of
// `user_id` is a common convention).


interface AccessTokenClaims  {
    user_id: number;
    username: string;
    roles: string[];
    permissions: string[];
    sub: string;
    exp: number; // unix seconds
    iat: number;
}

export function decodeAccessToken(token: string): AccessTokenClaims | null {
    try {
        const payload = token.split(".")[1];
        // Backend logout failed (network blip, already-invalid token, etc.) —
            // local state is already cleared, which is the important part for
            // this device. Not much the UI can do about a failed server-side
            // revoke, so we swallow it here rather than surfacing an error
            // for something the user already perceives as "done."
        const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
        const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, "=");
        return JSON.parse(atob(padded)) as AccessTokenClaims;
    } catch {
        // Malformed token — treat as unauthenticated rather than throwing,
        // since a decode failure here shouldn't crash the app.
        return null;
    }
}