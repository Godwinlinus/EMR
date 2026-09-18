import { useAuthStore } from "@/lib/auth/authStore";
import { hasAccess, type AccessRequirement } from "@/lib/auth/access";

export function useHasAccess(requirement: AccessRequirement): boolean {
    return useAuthStore((state) => hasAccess(state.user, requirement));
}

// This is what a component would use to hide a button, not gate a whole route:
// tsx
// const canDischarge = useHasAccess({ permissions: ["admissions.discharge"] });
// {canDischarge && <Button onClick={handleDischarge}>Discharge</Button>}