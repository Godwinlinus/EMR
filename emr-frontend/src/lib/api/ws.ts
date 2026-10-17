import { API_CONFIG } from "@/lib/api/config";

export function getWebSocketUrl(path: string) {
    return API_CONFIG.baseUrl.replace(/^http/, "ws") + path;
}