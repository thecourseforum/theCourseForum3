import { describe, it, expect, vi, beforeEach } from "vitest";
import type { CognitoIdTokenPayload } from "./verify.js";
import type { UserRow } from "$lib/server/db/queries/users.js";

/**
 * syncUserFromClaims must only map verified @virginia.edu tokens onto a
 * `users` row. Any other domain with the same local part would otherwise
 * claim the row of the UVA user who owns that computing ID.
 */

vi.mock("$env/dynamic/private", () => ({ env: {} }));

const queries = vi.hoisted(() => ({
    findUserByComputingId: vi.fn(),
    updateUser: vi.fn(),
    createUser: vi.fn(),
}));

vi.mock("$lib/server/db/queries/users.js", () => queries);

const verifyIdToken = vi.hoisted(() => vi.fn());
vi.mock("./verify.js", () => ({ verifyIdToken }));
vi.mock("./config.js", () => ({ getAuthConfig: () => ({}) }));

const refresh = vi.hoisted(() => vi.fn());
vi.mock("./cognito.js", () => ({ refresh }));

const { syncUserFromClaims, getSessionUser } = await import("./session.js");

const existingRow = {
    id: 7,
    username: "abc1de",
    email: "abc1de@virginia.edu",
    firstName: "Real",
    lastName: "User",
    graduationYear: 2027,
    computingId: "abc1de",
    lastLogin: "2026-12-01T00:00:00Z",
} as UserRow;

// Spread args so an explicit `undefined` is not replaced by a default value.
function claims(email: string, ...rest: [emailVerified?: unknown]) {
    const emailVerified = rest.length > 0 ? rest[0] : true;
    return {
        email,
        email_verified: emailVerified,
        given_name: "Real",
        family_name: "User",
    } as unknown as CognitoIdTokenPayload;
}

function expectNoUserQueries() {
    expect(queries.findUserByComputingId).not.toHaveBeenCalled();
    expect(queries.updateUser).not.toHaveBeenCalled();
    expect(queries.createUser).not.toHaveBeenCalled();
}

describe("syncUserFromClaims", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        queries.findUserByComputingId.mockResolvedValue(existingRow);
        queries.updateUser.mockResolvedValue(undefined);
    });

    it("maps a verified UVA email onto the matching user", async () => {
        const user = await syncUserFromClaims(claims("abc1de@virginia.edu"));
        expect(user?.id).toBe(7);
        expect(queries.findUserByComputingId).toHaveBeenCalledWith("abc1de");
        expect(queries.createUser).not.toHaveBeenCalled();
    });

    it("looks the user up by the lowercased computing ID", async () => {
        await syncUserFromClaims(claims("ABC1DE@Virginia.edu"));
        expect(queries.findUserByComputingId).toHaveBeenCalledWith("abc1de");
    });

    it("creates a user when none matches the computing ID", async () => {
        queries.findUserByComputingId.mockResolvedValue(null);
        queries.createUser.mockResolvedValue({ ...existingRow, id: 8 });

        const user = await syncUserFromClaims(claims("abc1de@virginia.edu"));
        expect(user?.id).toBe(8);
        expect(queries.createUser).toHaveBeenCalledWith(
            expect.objectContaining({
                computingId: "abc1de",
                email: "abc1de@virginia.edu",
            }),
        );
    });

    it("keeps names the user changed on their profile", async () => {
        queries.findUserByComputingId.mockResolvedValue({
            ...existingRow,
            firstName: "Alex",
            lastName: "Smith",
        });

        const user = await syncUserFromClaims(claims("abc1de@virginia.edu"));
        expect(user).toMatchObject({ firstName: "Alex", lastName: "Smith" });
        expect(queries.updateUser).toHaveBeenCalledWith(7, {
            lastLogin: expect.any(String),
        });
    });

    it("fills in missing names from the token", async () => {
        queries.findUserByComputingId.mockResolvedValue({
            ...existingRow,
            firstName: "",
            lastName: "",
        });

        await syncUserFromClaims(claims("abc1de@virginia.edu"));
        expect(queries.updateUser).toHaveBeenCalledWith(
            7,
            expect.objectContaining({ firstName: "Real", lastName: "User" }),
        );
    });

    it("accepts email_verified encoded as a string", async () => {
        const user = await syncUserFromClaims(
            claims("abc1de@virginia.edu", "true"),
        );
        expect(user?.id).toBe(7);
    });

    it("rejects another domain with the same computing ID", async () => {
        const user = await syncUserFromClaims(claims("abc1de@gmail.com"));
        expect(user).toBeNull();
        expectNoUserQueries();
    });

    it("rejects a lookalike UVA domain", async () => {
        const user = await syncUserFromClaims(
            claims("abc1de@virginia.edu.evil.com"),
        );
        expect(user).toBeNull();
        expectNoUserQueries();
    });

    it.each([false, "false", undefined])(
        "rejects an unverified email (email_verified=%s)",
        async (verified) => {
            const user = await syncUserFromClaims(
                claims("abc1de@virginia.edu", verified),
            );
            expect(user).toBeNull();
            expectNoUserQueries();
        },
    );
});

describe("getSessionUser", () => {
    function cookieJar() {
        return {
            get: vi.fn((name: string) =>
                name === "tcf_id_token" ? "id-token" : undefined,
            ),
            delete: vi.fn(),
        } as unknown as import("@sveltejs/kit").Cookies & {
            delete: ReturnType<typeof vi.fn>;
        };
    }

    beforeEach(() => {
        vi.clearAllMocks();
        queries.findUserByComputingId.mockResolvedValue(existingRow);
        queries.updateUser.mockResolvedValue(undefined);
    });

    it("keeps the session of a verified UVA user", async () => {
        verifyIdToken.mockResolvedValue(claims("abc1de@virginia.edu"));
        const cookies = cookieJar();
        const user = await getSessionUser(cookies);
        expect(user?.id).toBe(7);
        expect(cookies.delete).not.toHaveBeenCalled();
    });

    it("refreshes an expired session with the user's sub", async () => {
        const payload = Buffer.from(
            JSON.stringify({ sub: "user-sub", email: "abc1de@virginia.edu" }),
        ).toString("base64url");
        const stored: Record<string, string> = {
            tcf_id_token: `header.${payload}.signature`,
            tcf_refresh_token: "refresh-token",
        };
        const cookies = {
            get: (name: string) => stored[name],
            set: vi.fn(),
            delete: vi.fn(),
        } as unknown as import("@sveltejs/kit").Cookies;
        verifyIdToken
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce(claims("abc1de@virginia.edu"));
        refresh.mockResolvedValue({
            ok: true,
            tokens: {
                idToken: "new-id",
                accessToken: "new-access",
                refreshToken: "refresh-token",
            },
        });

        expect((await getSessionUser(cookies))?.id).toBe(7);
        expect(refresh).toHaveBeenCalledWith("refresh-token", "user-sub");
        expect(cookies.delete).not.toHaveBeenCalled();
    });

    it("does not recreate a deleted user from an old token", async () => {
        verifyIdToken.mockResolvedValue(claims("abc1de@virginia.edu"));
        queries.findUserByComputingId.mockResolvedValue(null);
        const cookies = cookieJar();
        expect(await getSessionUser(cookies)).toBeNull();
        expect(queries.createUser).not.toHaveBeenCalled();
        expect(cookies.delete).toHaveBeenCalledWith("tcf_id_token", {
            path: "/",
        });
    });

    it("does not sign in a new signup from an old token", async () => {
        verifyIdToken.mockResolvedValue(claims("abc1de@virginia.edu"));
        queries.findUserByComputingId.mockResolvedValue({
            ...existingRow,
            lastLogin: null,
        });
        const cookies = cookieJar();
        expect(await getSessionUser(cookies)).toBeNull();
        expect(queries.updateUser).not.toHaveBeenCalled();
        expect(cookies.delete).toHaveBeenCalledWith("tcf_id_token", {
            path: "/",
        });
    });

    it.each([
        ["a non-UVA email", claims("abc1de@gmail.com")],
        ["an unverified email", claims("abc1de@virginia.edu", false)],
    ])("clears the session cookies for %s", async (_label, token) => {
        verifyIdToken.mockResolvedValue(token);
        const cookies = cookieJar();
        expect(await getSessionUser(cookies)).toBeNull();
        expect(cookies.delete).toHaveBeenCalledWith("tcf_id_token", {
            path: "/",
        });
        expect(cookies.delete).toHaveBeenCalledWith("logged_in", {
            path: "/",
        });
    });
});
