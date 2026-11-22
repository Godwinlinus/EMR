import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "@/lib/auth/authStore";
import { PairedRevolution } from "../ui/paired-revolution";

/**
 * Wrap protected routes with this. On a hard refresh, the in-memory
 * access token is gone but the refresh token (localStorage) may still be
 * valid — initializeAuth() uses it to try to recover the session on boot.
 * isInitializing stays true until that resolves, so we render nothing
 * rather than bouncing to /login before recovery has had a chance.
 */

export function RequireAuth() {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const isInitializing = useAuthStore((state) => state.isInitializing);
    const location = useLocation();

    if (!isAuthenticated) {
        // Redirect to /login, but save the current location so we can
        // redirect back after a successful login.
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (isAuthenticated && isInitializing) {
        return <div
            className="flex min-h-48 w-full items-center justify-center"
            role="status"
            aria-label="Checking authentication"
        >
            <PairedRevolution />
        </div>;
    }

    return <Outlet />;
}