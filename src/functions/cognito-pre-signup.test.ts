import { describe, it, expect } from "vitest";
import { handler } from "./cognito-pre-signup.js";

function event(email: string | undefined) {
    return {
        triggerSource: "PreSignUp_SignUp",
        request: { userAttributes: { email } },
    };
}

describe("cognito pre-signup trigger", () => {
    it("passes a UVA address through unchanged", async () => {
        const e = event("abc1de@virginia.edu");
        await expect(handler(e)).resolves.toBe(e);
    });

    it("rejects another domain", async () => {
        await expect(handler(event("abc1de@gmail.com"))).rejects.toThrow(
            "@virginia.edu",
        );
    });

    it("rejects a missing email", async () => {
        await expect(handler(event(undefined))).rejects.toThrow();
    });
});
