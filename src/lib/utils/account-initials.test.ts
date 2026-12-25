import { afterEach, describe, expect, it, vi } from "vitest";
import {
    ACCOUNT_INITIALS_KEY,
    getAccountInitials,
    rememberAccountInitials,
} from "./account-initials";

const user = {
    id: 1,
    firstName: " Jane",
    lastName: "Doe",
    email: "jd4ab@virginia.edu",
};

describe("account initials", () => {
    afterEach(() => vi.unstubAllGlobals());

    it("uses the name, then the email", () => {
        expect(getAccountInitials(user)).toBe("JD");
        expect(getAccountInitials({ ...user, lastName: "" })).toBe("J");
        expect(
            getAccountInitials({ ...user, firstName: "", lastName: "" }),
        ).toBe("J");
        expect(getAccountInitials(null)).toBe("");
    });

    it("saves the initials and removes them without a user", () => {
        const saved = new Map<string, string>();
        vi.stubGlobal("localStorage", {
            setItem: (key: string, value: string) => saved.set(key, value),
            removeItem: (key: string) => saved.delete(key),
        });

        rememberAccountInitials(user);
        expect(saved.get(ACCOUNT_INITIALS_KEY)).toBe("JD");
        rememberAccountInitials(null);
        expect(saved.has(ACCOUNT_INITIALS_KEY)).toBe(false);
    });

    it("does nothing when browser storage is unavailable", () => {
        vi.stubGlobal("localStorage", {
            setItem: () => {
                throw new Error("blocked");
            },
        });

        expect(() => rememberAccountInitials(user)).not.toThrow();
    });
});
