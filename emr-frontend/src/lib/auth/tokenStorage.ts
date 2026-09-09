const REFRESH_TOKEN_KEY = "refresh_token";

// In-memory only — deliberately NOT persisted anywhere. A page reload
// wipes it, which is correct: on reload, apiClient/authManager should
// use the refresh token to get a fresh access token, not trust a stale
// one that might have already expired or been revoked.
let accessToken: string | null = null;

function getAccessToken(): string | null {
    // TODO: return in-memory JWT access token
    return accessToken;
}

function setAccessToken(token: string | null): void {
    accessToken = token;
}

function getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
}

function setRefreshToken(token: string | null): void {
    if (token) {
        localStorage.setItem(REFRESH_TOKEN_KEY, token);
    } else {
        localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
}

function clear(): void {
    accessToken = null;
    localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export const tokenStore = {
    getAccessToken,
    setAccessToken,
    getRefreshToken,
    setRefreshToken,
    clear,
};