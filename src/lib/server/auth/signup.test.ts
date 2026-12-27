import { beforeEach, describe, expect, it, vi } from "vitest";

const { signUp, saveSignup } = vi.hoisted(() => ({
    signUp: vi.fn(),
    saveSignup: vi.fn(),
}));
vi.mock("$env/dynamic/private", () => ({ env: {} }));
vi.mock("$lib/server/auth", () => ({ signUp }));
vi.mock("$lib/server/db/queries/users", () => ({ saveSignup }));

import { actions } from "../../../routes/auth/signup/+page.server";

function submit(fields: Record<string, string>) {
    const event = {
        request: new Request("http://localhost/auth/signup", {
            method: "POST",
            body: new URLSearchParams({
                email: "mst3k@virginia.edu",
                password: "Test1234!",
                ...fields,
            }),
        }),
        url: new URL("http://localhost/auth/signup?redirectTo=/CS/2100"),
        setHeaders: vi.fn(),
    };
    return actions.default(
        event as unknown as Parameters<typeof actions.default>[0],
    );
}

describe("signing up", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        signUp.mockResolvedValue({ ok: true });
        saveSignup.mockResolvedValue(undefined);
    });

    it.each([
        { case: "no names", firstName: "", lastName: "" },
        { case: "no first name", firstName: "", lastName: "Doe" },
        { case: "no last name", firstName: "Jane", lastName: "" },
        { case: "only spaces", firstName: "  ", lastName: "  " },
    ])("rejects $case and keeps the input", async ({ firstName, lastName }) => {
        const result = await submit({ firstName, lastName });

        expect(result).toMatchObject({
            status: 400,
            data: {
                error: "First and last name are required.",
                email: "mst3k@virginia.edu",
                firstName: firstName.trim(),
                lastName: lastName.trim(),
            },
        });
        expect(signUp).not.toHaveBeenCalled();
    });

    it("rejects names that don't fit in the database", async () => {
        const result = await submit({
            firstName: "J".repeat(151),
            lastName: "Doe",
        });

        expect(result).toMatchObject({
            status: 400,
            data: {
                error: "First and last name must be 150 characters or fewer.",
            },
        });
        expect(signUp).not.toHaveBeenCalled();
    });

    it("saves the trimmed names in the database and not in Cognito", async () => {
        await expect(
            submit({
                email: "MST3K@virginia.edu",
                firstName: " Jane ",
                lastName: " Doe ",
            }),
        ).rejects.toMatchObject({
            status: 303,
            location:
                "/auth/verify?username=MST3K%40virginia.edu&redirectTo=%2FCS%2F2100",
        });
        expect(signUp.mock.calls).toEqual([
            ["MST3K@virginia.edu", "Test1234!"],
        ]);
        expect(saveSignup).toHaveBeenCalledWith({
            email: "mst3k@virginia.edu",
            computingId: "mst3k",
            firstName: "Jane",
            lastName: "Doe",
        });
    });

    it("saves nothing when Cognito rejects the signup", async () => {
        signUp.mockResolvedValue({ ok: false, message: "Already exists." });

        const result = await submit({ firstName: "Jane", lastName: "Doe" });

        expect(result).toMatchObject({
            status: 400,
            data: { error: "Already exists." },
        });
        expect(saveSignup).not.toHaveBeenCalled();
    });

    it("still goes to verification when the name can't be saved", async () => {
        const log = vi.spyOn(console, "error").mockImplementation(() => {});
        saveSignup.mockRejectedValue(new Error("database down"));

        await expect(
            submit({ firstName: "Jane", lastName: "Doe" }),
        ).rejects.toMatchObject({ status: 303 });
        expect(log).toHaveBeenCalledOnce();
        log.mockRestore();
    });
});
