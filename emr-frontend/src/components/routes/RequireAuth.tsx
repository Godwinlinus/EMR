import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";

/**
 * Wrap protected routes with this, e.g.:
 *
 *   <Route element={<RequireAuth />}>
 *     <Route path="/patients" element={<PatientsPage />} />
 *     <Route path="/patients/:id" element={<PatientDetailPage />} />
 *   </Route>
 *
 * No loading state needed here: since the backend doesn't support an
 * httpOnly-cookie refresh token, there's no silent "try to recover the
 * session" step to await on boot — tokenStore is either populated
 * (in-memory, this tab) or it isn't. A hard refresh always means
 * logged-out, checked synchronously.
 */
export function RequireAuth() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    // Preserve where the user was headed so the login page can send them
    // back after a successful login, instead of always landing on a
    // generic home page.
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}