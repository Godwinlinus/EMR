import { tokenStore } from "./tokenStorage";

const REFRESH_TOKEN_KEY = "refresh_token";

type LogoutListener = () => void;
const Listeners = new Set<LogoutListener>();

function onCrossTabLogout(listener: LogoutListener): () => void {
    Listeners.add(listener);
    return () => Listeners.delete(listener);
}

function handleStorageEvent(event: StorageEvent): void {
    const isRefreshTokenRemoved = (event.key === REFRESH_TOKEN_KEY && event.newValue === null);
    if (isRefreshTokenRemoved) return; // ignore — this tab cleared the refresh token, not another tab

        // The refresh token was cleared in another tab — broadcast logout
        // This tab's in-memory access token is now stale — the session
        // that issued it is dead. Clear it locally (localStorage refresh
        // token is already gone, that's what triggered this).
        tokenStore.setRefreshToken(null);
        Listeners.forEach((listener) => listener());
}

window.addEventListener("storage", handleStorageEvent);

export const crossTabAuthSync = { onCrossTabLogout };
