export const API_CONFIG = {
    baseUrl: import.meta.env.VITE_API_BASE_URL,
    timeout: 30_000,
    } as const;

if (!API_CONFIG.baseUrl) {
    throw new Error("VITE_API_BASE_URL is not configured");
}