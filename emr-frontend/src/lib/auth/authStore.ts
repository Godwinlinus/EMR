import { create } from "zustand";
import { tokenStore } from "./tokenStorage";
import { authManager } from "./authManager";
import { crossTabAuthSync } from "./crossTabAuthSync";
import { authApi } from "@/features/auth/api/auth.api";
import { decodeAccessToken } from "./jwt";

export interface AuthUser {
    id: number;
    username: string;
    roles: string[],
    permissions: string[],
}

// IsInitializing is true on first load, until the auth state is fully 
// determined (either a valid access token is present, or the refresh 
// token has been used to get a new one, or both are missing/invalid). 
// This allows components to avoid rendering protected content while the auth state is still being determined.
interface AuthState {
    user: AuthUser | null;
    isAuthenticated: boolean;
    isInitializing: boolean;
    setSessionFromToken: (accessToken: string) => void;
    clearSession: () => void;
    logout: () => Promise<void>;
}

function userFromToken(accessToken: string): AuthUser | null {
    const claims = decodeAccessToken(accessToken);
    if (!claims) return null;
    return {
        id: claims.user_id,
        username: claims.username,
        roles: claims.roles,
        permissions: claims.permissions,
    };
}
export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isAuthenticated: false,
    isInitializing: true,

    setSessionFromToken: (accessToken) => {
        const user = userFromToken(accessToken);
        set({ user , isAuthenticated: !!user, isInitializing: false });
    },

    // Local-only reset — does NOT call the backend. Used by the cross-tab
    // listener (the OTHER tab already revoked the token) and as a fallback
    // when authManager.refresh() fails (nothing left to revoke).
    clearSession: () => {
        tokenStore.clear();
        
        set({ user: null, isAuthenticated: false, isInitializing: false });
    },
    logout: async () => {
        const refreshToken = tokenStore.getRefreshToken();
        tokenStore.clear();
        set({ user: null, isAuthenticated: false, isInitializing: false });

        if (refreshToken) {
            try {
                await authApi.logout({refresh_token: refreshToken});
            } catch {
                // Local state is already cleared — that's what matters for
                // this device. A failed server-side revoke isn't something
                // the user can act on, so we don't surface it.
            }
        }

        
    },
}));

export async function initializeAuth() {
    const hasRefreshToken = !!tokenStore.getRefreshToken();

    if (!hasRefreshToken) {
        useAuthStore.setState({ isInitializing: false });
        return;
    }

    const refreshed = await authManager.refresh();

    if (refreshed) {
        const accessToken = tokenStore.getAccessToken();
        if (accessToken) {
            useAuthStore.getState().setSessionFromToken(accessToken);
            return;
        }
    }
    
    useAuthStore.setState({ isInitializing: false });
}

// Sync logout across tabs — the OTHER tab already called the backend,
// this tab only needs to reset its own local state.
crossTabAuthSync.onCrossTabLogout(() => {
    useAuthStore.getState().clearSession();
});