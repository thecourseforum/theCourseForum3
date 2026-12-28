import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    deleteUser: vi.fn(),
    purgeTagsWithRetry: vi.fn(),
    finishAccountDeletion: vi.fn(),
    clearSession: vi.fn(),
}));
vi.mock("$env/dynamic/private", () => ({ env: {} }));
vi.mock("$lib/server/db", () => ({ db: {} }));
vi.mock("$lib/server/db/queries/users", () => ({
    deleteUser: mocks.deleteUser,
}));
vi.mock("$lib/server/cache", async (original) => ({
    ...(await original<typeof import("$lib/server/cache")>()),
    purgeTagsWithRetry: mocks.purgeTagsWithRetry,
}));
vi.mock("$lib/server/auth", () => ({
    finishAccountDeletion: mocks.finishAccountDeletion,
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
        mocks.deleteUser.mockResolvedValue([
            {
                courseId: 1,
                instructorId: 2,
                subdeptMnemonic: "CS",
                deptId: 3,
                userId: "7",
            },
        ]);
        mocks.finishAccountDeletion.mockResolvedValue(true);
        mocks.purgeTagsWithRetry.mockResolvedValue(true);
    });

    it("hides the data, then deletes the login and purges cached pages", async () => {
        await expect(submitDelete()).rejects.toMatchObject({
            status: 303,
            location: "/",
        });

        expect(mocks.deleteUser).toHaveBeenCalledWith(7);
        expect(mocks.finishAccountDeletion).toHaveBeenCalledWith(
            7,
            "access-token",
        );
        expect(mocks.purgeTagsWithRetry.mock.calls[0][0]).toContain(
            "course-instructor:1:2",
        );
        expect(mocks.clearSession).toHaveBeenCalledOnce();
    });

    it("signs out and asks to sign in once more when the login and the cache fail", async () => {
        mocks.finishAccountDeletion.mockResolvedValue(false);
        mocks.purgeTagsWithRetry.mockResolvedValue(false);

        await expect(submitDelete()).rejects.toMatchObject({
            status: 303,
            location: "/auth/login?finishDeletion",
        });

        expect(mocks.clearSession).toHaveBeenCalledOnce();
        expect(console.error).toHaveBeenCalledWith(
            "[profile] cached pages of a deleted account were not purged",
        );
    });

    it("keeps the login and session when the data can't be hidden", async () => {
        mocks.deleteUser.mockRejectedValue(new Error("db down"));

        await expect(submitDelete()).rejects.toThrow("db down");

        expect(mocks.finishAccountDeletion).not.toHaveBeenCalled();
        expect(mocks.clearSession).not.toHaveBeenCalled();
    });
});
