import { describe, it, expect, vi } from "vitest";

// Mock the DB module to avoid real database connections.
// DB-dependent redirect paths will be tested separately.
vi.mock("$lib/server/db/index.js", () => ({
    db: {
        select: () => ({
            from: () => ({
                innerJoin: () => ({
                    where: () => ({
                        limit: () => Promise.resolve([]),
                    }),
                }),
                where: () => ({
                    limit: () => Promise.resolve([]),
                }),
            }),
        }),
    },
}));

vi.mock("$lib/server/db/schema.js", () => ({
    courses: { id: "id", subdepartmentId: "subdepartmentId", number: "number" },
    subdepartments: {
        id: "id",
        mnemonic: "mnemonic",
        departmentId: "departmentId",
    },
}));

vi.mock("drizzle-orm", () => ({
    eq: (a: unknown, b: unknown) => ({ a, b }),
}));

import { resolveLegacyRedirect } from "./index";

function url(path: string, search = ""): URL {
    return new URL(`http://localhost${path}${search}`);
}

describe("resolveLegacyRedirect", () => {
    describe("trailing-slash normalization", () => {
        it("strips trailing slash and preserves query string", async () => {
            const result = await resolveLegacyRedirect(
                url("/browse/CS/", "?page=2"),
            );
            expect(result).toEqual({
                location: "/browse/CS?page=2",
                status: 301,
            });
        });

        it("strips trailing slash for nested paths", async () => {
            const result = await resolveLegacyRedirect(
                url("/profile/reviews/"),
            );
            expect(result).toEqual({
                location: "/profile/reviews",
                status: 301,
            });
        });

        it.each([
            ["//evil.example/", "/evil.example"],
            ["///evil.example/", "/evil.example"],
            ["/.//evil.example/", "/evil.example"],
            ["/\\evil.example/", "/evil.example"],
            ["//evil.example//", "/evil.example/"],
            ["//", "/"],
            ["///", "/"],
        ])("keeps %s on this site", async (path, location) => {
            const result = await resolveLegacyRedirect(url(path));
            expect(result).toEqual({ location, status: 301 });
        });

        it("does NOT strip the root path slash", async () => {
            const result = await resolveLegacyRedirect(url("/"));
            expect(result).toBeNull();
        });
    });

    describe("static path rewrites", () => {
        it("/login -> /auth/login", async () => {
            const result = await resolveLegacyRedirect(url("/login"));
            expect(result).toEqual({ location: "/auth/login", status: 301 });
        });

        it("/cognito-callback -> /auth/callback", async () => {
            const result = await resolveLegacyRedirect(
                url("/cognito-callback"),
            );
            expect(result).toEqual({
                location: "/auth/callback",
                status: 301,
            });
        });

        it("/logout -> /auth/logout", async () => {
            const result = await resolveLegacyRedirect(url("/logout"));
            expect(result).toEqual({ location: "/auth/logout", status: 301 });
        });

        it("/reviews -> /profile/reviews", async () => {
            const result = await resolveLegacyRedirect(url("/reviews"));
            expect(result).toEqual({
                location: "/profile/reviews",
                status: 301,
            });
        });

        it("preserves query string on static redirects", async () => {
            const result = await resolveLegacyRedirect(
                url("/login", "?next=/browse"),
            );
            expect(result).toEqual({
                location: "/auth/login?next=/browse",
                status: 301,
            });
        });
    });

    describe("clubs/schedule out-of-scope redirects", () => {
        it("/clubs -> /browse", async () => {
            const result = await resolveLegacyRedirect(url("/clubs"));
            expect(result).toEqual({ location: "/browse", status: 301 });
        });

        it("/clubs/anything -> /browse", async () => {
            const result = await resolveLegacyRedirect(
                url("/clubs/some-club/page"),
            );
            expect(result).toEqual({ location: "/browse", status: 301 });
        });

        it("/schedule -> /browse", async () => {
            const result = await resolveLegacyRedirect(url("/schedule"));
            expect(result).toEqual({ location: "/browse", status: 301 });
        });

        it("/schedule/fall-2024 -> /browse", async () => {
            const result = await resolveLegacyRedirect(
                url("/schedule/fall-2024"),
            );
            expect(result).toEqual({ location: "/browse", status: 301 });
        });
    });

    describe("/course/<MN>/<num> mnemonic-style (pure, no DB)", () => {
        it("/course/CS/1110 -> /CS/1110", async () => {
            const result = await resolveLegacyRedirect(url("/course/CS/1110"));
            expect(result).toEqual({ location: "/CS/1110", status: 301 });
        });

        it("/course/apma/3100 -> /APMA/3100 (uppercased)", async () => {
            const result = await resolveLegacyRedirect(
                url("/course/apma/3100"),
            );
            expect(result).toEqual({ location: "/APMA/3100", status: 301 });
        });

        it("/course/MATH/2310 -> /MATH/2310", async () => {
            const result = await resolveLegacyRedirect(
                url("/course/MATH/2310"),
            );
            expect(result).toEqual({ location: "/MATH/2310", status: 301 });
        });
    });

    describe("numeric course ID patterns (DB-dependent, returns null with empty DB mock)", () => {
        it("/course/123 returns null when DB lookup yields no rows", async () => {
            const result = await resolveLegacyRedirect(url("/course/123"));
            expect(result).toBeNull();
        });

        it("/course/123/45 returns null when DB lookup yields no rows", async () => {
            const result = await resolveLegacyRedirect(url("/course/123/45"));
            expect(result).toBeNull();
        });

        it("/course/123/45/sort=rating returns null when DB lookup yields no rows", async () => {
            const result = await resolveLegacyRedirect(
                url("/course/123/45/sort=rating"),
            );
            expect(result).toBeNull();
        });

        it("/department/7 returns null (handled by real route, not redirect)", async () => {
            const result = await resolveLegacyRedirect(url("/department/7"));
            expect(result).toBeNull();
        });
    });

    describe("non-matching paths return null", () => {
        it("/browse returns null (no redirect needed)", async () => {
            const result = await resolveLegacyRedirect(url("/browse"));
            expect(result).toBeNull();
        });

        it("/CS/1110 returns null (already in new format)", async () => {
            const result = await resolveLegacyRedirect(url("/CS/1110"));
            expect(result).toBeNull();
        });

        it("/auth/login returns null", async () => {
            const result = await resolveLegacyRedirect(url("/auth/login"));
            expect(result).toBeNull();
        });
    });
});
