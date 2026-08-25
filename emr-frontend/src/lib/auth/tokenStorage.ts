import type { AuthTokens } from "@/types/api";

const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";

export const tokenStorage = {
    getAccessToken(): string | null {
        return localStorage.getItem(ACCESS_TOKEN_KEY);
    },

    getRefreshToken(): string | null {
        return localStorage.getItem(REFRESH_TOKEN_KEY);
    },

    setTokens(tokens: AuthTokens): void {
        localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access_token);

        if (tokens.refresh_token) {
            localStorage.setItem(
                REFRESH_TOKEN_KEY,
                tokens.refresh_token,
            );
        }
    },

    clear(): void {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
    },

    hasAccessToken(): boolean {
        return Boolean(this.getAccessToken());
    },
};