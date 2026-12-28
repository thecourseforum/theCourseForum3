import { beforeEach, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
    signIn: vi.fn(),
    setSession: vi.fn(),
    syncUserFromClaims: vi.fn(),
    verifyIdToken: vi.fn(),
    finishAccountDeletion: vi.fn(),
}));
const findUserByCognitoSub = vi.hoisted(() => vi.fn());
vi.mock("$env/dynamic/private", () => ({ env: {} }));
vi.mock("$lib/server/auth", () => auth);
vi.mock("$lib/server/db/queries/users", () => ({ findUserByCognitoSub }));

import { actions } from "../../../routes/auth/login/+page.server";

function loginEvent() {
    return {
        request: new Request("http://localhost/auth/login", {
            method: "POST",
            body: new URLSearchParams({
                email: "mst3k@virginia.edu",
                password: "Test1234!",
            }),
        }),
        url: new URL("http://localhost/auth/login?redirectTo=/profile"),
        cookies: { set: vi.fn() },
        setHeaders: vi.fn(),
    };
}

beforeEach(() => vi.resetAllMocks());

it("sends an unverified user to verification without signing them in", async () => {
    auth.signIn.mockResolvedValue({ ok: false, code: "USER_NOT_CONFIRMED" });
    const event = loginEvent();

    await expect(
        actions.default(
            event as unknown as Parameters<typeof actions.default>[0],
        ),
    ).rejects.toMatchObject({
        status: 303,
        location:
            "/auth/verify?username=mst3k%40virginia.edu&redirectTo=%2Fprofile",
    });
    expect(auth.setSession).not.toHaveBeenCalled();
    expect(event.cookies.set).not.toHaveBeenCalled();
});

it.each([
    [true, 403],
    [false, 502],
])(
    "finishes deleting an account's login instead of signing in (%s)",
    async (finished, status) => {
        auth.signIn.mockResolvedValue({
            ok: true,
            tokens: { idToken: "id", accessToken: "access" },
        });
        auth.verifyIdToken.mockResolvedValue({ sub: "old-sub" });
        auth.syncUserFromClaims.mockResolvedValue(null);
        auth.finishAccountDeletion.mockResolvedValue(finished);
        findUserByCognitoSub.mockResolvedValue({
            id: 7,
            deletedAt: "2026-12-02T00:00:00Z",
        });

        const result = await actions.default(
            loginEvent() as unknown as Parameters<typeof actions.default>[0],
        );

        expect(result).toMatchObject({ status });
        expect(auth.finishAccountDeletion).toHaveBeenCalledWith(7, "access");
        expect(auth.setSession).not.toHaveBeenCalled();
    },
);
