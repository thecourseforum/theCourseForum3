import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    deleteUser: vi.fn(),
    purgeTags: vi.fn(),
    deleteLogin: vi.fn(),
    clearSession: vi.fn(),
}));
vi.mock("$env/dynamic/private", () => ({ env: {} }));
vi.mock("$lib/server/db", () => ({ db: {} }));
vi.mock("$lib/server/db/queries/users", () => ({
    deleteUser: mocks.deleteUser,
}));
vi.mock("$lib/server/cache", async (original) => ({
    ...(await original<typeof import("$lib/server/cache")>()),
    purgeTags: mocks.purgeTags,
}));
vi.mock("$lib/server/auth", () => ({
    deleteLogin: mocks.deleteLogin,
    clearSession: mocks.clearSession,
}));

import { actions } from "../../../routes/profile/+page.server";

function submitDelete() {
    return actions.delete({
        cookies: { get: () => "access-token" },
        locals: { user: { id: 7 } },
        setHeaders: vi.fn(),
    } as unknown as Parameters<typeof actions.delete>[0]);
}

describe("deleting the profile", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        vi.spyOn(console, "error").mockImplementation(() => {});
        mocks.deleteUser.mockImplementation(
            async (_id: number, beforeCommit: () => Promise<void>) => {
                await beforeCommit();
                return [
                    {
                        courseId: 1,
                        instructorId: 2,
                        subdeptMnemonic: "CS",
                        deptId: 3,
                        userId: "7",
                    },
                ];
            },
        );
        mocks.deleteLogin.mockResolvedValue({ ok: true });
    });

    it("deletes the data and the login, then purges cached pages", async () => {
        await expect(submitDelete()).rejects.toMatchObject({
            status: 303,
            location: "/",
        });

        expect(mocks.deleteUser).toHaveBeenCalledWith(7, expect.any(Function));
        expect(mocks.purgeTags.mock.calls[0][0]).toContain(
            "course-instructor:1:2",
        );
        expect(mocks.deleteLogin).toHaveBeenCalledWith("access-token");
        expect(mocks.clearSession).toHaveBeenCalledOnce();
    });

    it("splits a large purge into batches", async () => {
        mocks.deleteUser.mockResolvedValue(
            Array.from({ length: 200 }, (_, i) => ({
                courseId: i,
                instructorId: i,
                subdeptMnemonic: "CS",
                deptId: 3,
                userId: "7",
            })),
        );

        await expect(submitDelete()).rejects.toMatchObject({ status: 303 });

        const batches = mocks.purgeTags.mock.calls.map(([tags]) => tags);
        expect(batches.every((tags) => tags.length <= 100)).toBe(true);
        expect(batches.flat()).toHaveLength(605);
        expect(batches.flat()).toContain("course-instructor:199:199");
    });

    it("deletes nothing when the login can't be deleted", async () => {
        mocks.deleteLogin.mockResolvedValue({ ok: false, code: "UNKNOWN" });

        await expect(submitDelete()).rejects.toMatchObject({ status: 502 });

        expect(mocks.purgeTags).not.toHaveBeenCalled();
        expect(mocks.clearSession).not.toHaveBeenCalled();
    });

    it("finishes when the login is already gone", async () => {
        mocks.deleteLogin.mockResolvedValue({
            ok: false,
            code: "USER_NOT_FOUND",
        });

        await expect(submitDelete()).rejects.toMatchObject({ status: 303 });

        expect(mocks.clearSession).toHaveBeenCalledOnce();
    });

    it("keeps the login and session when the data can't be deleted", async () => {
        mocks.deleteUser.mockRejectedValue(new Error("db down"));

        await expect(submitDelete()).rejects.toThrow("db down");

        expect(mocks.deleteLogin).not.toHaveBeenCalled();
        expect(mocks.clearSession).not.toHaveBeenCalled();
    });
});
