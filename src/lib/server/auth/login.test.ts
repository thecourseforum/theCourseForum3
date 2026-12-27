import { expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
    signIn: vi.fn(),
    setSession: vi.fn(),
    syncUserFromClaims: vi.fn(),
    verifyIdToken: vi.fn(),
}));
vi.mock("$env/dynamic/private", () => ({ env: {} }));
vi.mock("$lib/server/auth", () => auth);

import { actions } from "../../../routes/auth/login/+page.server";

it("sends an unverified user to verification without signing them in", async () => {
    auth.signIn.mockResolvedValue({ ok: false, code: "USER_NOT_CONFIRMED" });
    const event = {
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
