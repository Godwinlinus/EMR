import { describe, expect, it } from "vitest";
import { hasAccess } from "./access";
import type { AuthUser } from "./authStore";

function makeUser(overrides: Partial<AuthUser> = {}): AuthUser {
    return {
        id: 1,
        username: "testuser",
        roles: [],
        permissions: [],
        ...overrides,
    };
}

describe("hasAccess", () => {
    it("denies access when user is null", () => {
        expect(hasAccess(null, { permissions: ["patients.view"] })).toBe(false);
    });

    it("allows access when no requirement is specified", () => {
        const user = makeUser();
        expect(hasAccess(user, {})).toBe(true);
    });

    describe("permissions only", () => {
        it("allows when user has the single required permission", () => {
            const user = makeUser({ permissions: ["patients.view"] });
            expect(hasAccess(user, { permissions: ["patients.view"] })).toBe(true);
        });

        it("denies when user lacks the required permission", () => {
            const user = makeUser({ permissions: ["patients.view"] });
            expect(hasAccess(user, { permissions: ["patients.create"] })).toBe(false);
        });

        it("mode 'all' requires every permission", () => {
            const user = makeUser({ permissions: ["patients.view"] });
            expect(
                hasAccess(user, { permissions: ["patients.view", "patients.create"], mode: "all" }),
            ).toBe(false);
        });

        it("mode 'any' requires only one permission", () => {
            const user = makeUser({ permissions: ["patients.view"] });
            expect(
                hasAccess(user, { permissions: ["patients.view", "patients.create"], mode: "any" }),
            ).toBe(true);
        });
    });

    describe("roles only", () => {
        it("allows when user has the required role", () => {
            const user = makeUser({ roles: ["NURSE"] });
            expect(hasAccess(user, { roles: ["NURSE"] })).toBe(true);
        });

        it("denies when user lacks the required role", () => {
            const user = makeUser({ roles: ["NURSE"] });
            expect(hasAccess(user, { roles: ["SUPER_ADMIN"] })).toBe(false);
        });
    });

    describe("permissions AND roles combined", () => {
        it("allows only when both groups pass", () => {
            const user = makeUser({ roles: ["NURSE"], permissions: ["vitals.create"] });
            expect(hasAccess(user, { roles: ["NURSE"], permissions: ["vitals.create"] })).toBe(true);
        });

        it("denies when role passes but permission doesn't", () => {
            const user = makeUser({ roles: ["NURSE"], permissions: [] });
            expect(hasAccess(user, { roles: ["NURSE"], permissions: ["vitals.create"] })).toBe(false);
        });

        it("denies when permission passes but role doesn't", () => {
            const user = makeUser({ roles: [], permissions: ["vitals.create"] });
            expect(hasAccess(user, { roles: ["NURSE"], permissions: ["vitals.create"] })).toBe(false);
        });
    });
});