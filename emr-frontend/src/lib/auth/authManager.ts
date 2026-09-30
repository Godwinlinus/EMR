import { tokenStore } from "./tokenStorage";
import { API_CONFIG } from "../api/config";

interface AuthTokens {
    access_token: string;
    refresh_token: string;
    expires_in: number;
}

interface AuthTokensEnvelope {
    success: true;
    message: string;
    data: AuthTokens;
}

//  Attempts to refresh the access token using the stored (session-based)
//  refresh token. This is the ONLY function allowed to mutate auth state
//  (tokenStore.setAccessToken, clearing on failure, broadcasting logout).
//  apiClient calls this and nothing else when it sees a 401 — it never
//  touches tokenStore directly for writes.

//  @returns true if refresh succeeded (a new access token is now stored
//           and the caller should retry the original request once).
//           false if refresh failed (refresh token invalid/expired) —
//           by this point authManager has already cleared tokens and
//           the caller should let the original 401 propagate as an error.
 
async function refresh(): Promise<boolean> {
    // TODO: read refresh token from tokenStore
    const refreshToken = tokenStore.getRefreshToken()

    if (!refreshToken) {
        // Nothing to refresh with — don't even attempt the call.
        return false;
    }

    try {
        const response = await fetch(`${API_CONFIG.baseUrl}/auth/refresh`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ refresh_token: refreshToken }),
        });

        if (!response.ok) {
            // Refresh failed — clear tokens and broadcast logout
            // this could be that the refresh token is rotated, revoked
            // expired or used
            tokenStore.clear();
            // TODO: broadcast cross-tab logout
            return false;
        }

        const envelope = (await response.json()) as AuthTokensEnvelope;
        const data = envelope.data;

        // Backend rotates on every call — BOTH must be stored, or the
        // next refresh attempt uses an already-revoked refresh token.
        tokenStore.setAccessToken(data.access_token);
        tokenStore.setRefreshToken(data.refresh_token);

        return true;
    } catch {
        // Network failure during refresh (offline, DNS, etc.) — not a
        // rejected token, just couldn't reach the server. Don't clear
        // tokens here: the refresh token may still be valid, and
        // clearing it would force a real logout over a transient
        // network blip. Let the caller's original request fail as a
        // network error instead.
        return false;
    }
}

export const authManager = {
    refresh,
};