import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/lib/auth/authStore";
import { hasAccess, type AccessRequirement } from "@/lib/auth/access";

interface RequirePermissionProps extends AccessRequirement {}

/**
 * Wrap routes that need specific permissions/roles beyond just being
 * logged in. Nest inside RequireAuth so auth state is already resolved
 * by the time this runs — this component assumes the user is
 * authenticated and isInitializing is already false.
 *
 *   <Route element={<RequireAuth />}>
 *     <Route element={<RequirePermission permissions={["admissions.discharge"]} />}>
 *       <Route path="/admissions/:id/discharge" element={<DischargePage />} />
 *     </Route>
 *   </Route>
 */

export function RequirePermission({ permissions, roles, mode }: RequirePermissionProps) {  
    const user = useAuthStore((state) => state.user);
    const allowed = hasAccess(user, { permissions, roles, mode });

    if (!allowed) {
        // User is authenticated but doesn't have the required permissions/roles.
        // Redirect to a "403 Forbidden" page or some other appropriate page.
        return <Navigate to="/unauthorized" replace />;    
    }  
    
    return <Outlet />;
}