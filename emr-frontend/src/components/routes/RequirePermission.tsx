import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";

interface RequirePermissionProps {
  /** Exact permission required, e.g. "billing.invoice.create". */
  permission?: string;
  /** Alternative to `permission` — passes if the user holds at least one
   *  of these, e.g. anyOf={["billing.invoice.view", "billing.payment.view"]}. */
  anyOf?: string[];
  redirectTo?: string;
}

/**
 * Route-level permission guard, for hiding entire pages a user isn't
 * allowed to reach — e.g.:
 *
 *   <Route element={<RequireAuth />}>
 *     <Route element={<RequirePermission permission="billing.invoice.create" />}>
 *       <Route path="/invoices/new" element={<CreateInvoicePage />} />
 *     </Route>
 *   </Route>
 *
 * For hiding a single button or form section within an otherwise
 * accessible page, use useHasPermission directly instead — a whole extra
 * route + redirect is the wrong tool for "don't show this one button".
 *
 * Same caveat as usePermission: this is UX polish, not the security
 * boundary. A user who bypasses this (dev tools, stale client bundle)
 * still gets a 403 from the backend's own RequirePermission middleware
 * the moment they try to actually do anything.
 */
export function RequirePermission({
  permission,
  anyOf,
  redirectTo = "/forbidden",
}: RequirePermissionProps) {
  const permissions = useAuthStore((state) => state.permissions);

  const allowed = permission
    ? permissions.includes(permission)
    : anyOf
      ? anyOf.some((p) => permissions.includes(p))
      : true;

  if (!allowed) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}