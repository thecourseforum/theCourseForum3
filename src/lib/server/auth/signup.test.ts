import { beforeEach, describe, expect, it, vi } from "vitest";

const { signUp } = vi.hoisted(() => ({ signUp: vi.fn() }));
vi.mock("$env/dynamic/private", () => ({ env: {} }));
vi.mock("$lib/server/auth", () => ({ signUp }));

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

    it("creates the account with trimmed names", async () => {
        await expect(
            submit({ firstName: " Jane ", lastName: " Doe " }),
        ).rejects.toMatchObject({
            status: 303,
            location: "/auth/verify?username=mst3k%40virginia.edu",
        });
        expect(signUp).toHaveBeenCalledWith("mst3k@virginia.edu", "Test1234!", {
            givenName: "Jane",
            familyName: "Doe",
        });
    });
});
