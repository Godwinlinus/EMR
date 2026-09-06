import { useAuthStore } from "@/stores/authStore";

// Reads from useAuthStore, which mirrors the permissions embedded in the
// access token's JWT claims (see jwt.ts / authManager.ts). This is a UX
// shortcut for hiding/disabling UI the user can't use — NOT a security
// boundary. Every actual authorization decision still happens
// server-side via RequirePermission middleware, which never trusts
// anything the frontend claims. Don't use these hooks to guard anything
// where a bypassed check would expose real data — the backend already
// enforces that regardless of what the UI shows.

export function useHasPermission(permission: string): boolean {
  return useAuthStore((state) => state.permissions.includes(permission));
}

export function useHasAnyPermission(permissions: string[]): boolean {
  return useAuthStore((state) =>
    permissions.some((p) => state.permissions.includes(p))
  );
}

export function useHasAllPermissions(permissions: string[]): boolean {
  return useAuthStore((state) =>
    permissions.every((p) => state.permissions.includes(p))
  );
}