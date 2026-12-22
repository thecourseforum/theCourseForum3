import { describe, it, expect } from "vitest";
import { parseUvaEmail } from "./email.js";

describe("parseUvaEmail", () => {
    it("accepts a UVA address and returns the computing ID", () => {
        expect(parseUvaEmail("abc1de@virginia.edu")).toEqual({
            email: "abc1de@virginia.edu",
            computingId: "abc1de",
        });
    });

    it("normalizes case and surrounding whitespace", () => {
        expect(parseUvaEmail("  ABC1DE@Virginia.EDU ")).toEqual({
            email: "abc1de@virginia.edu",
            computingId: "abc1de",
        });
    });

    it.each(["ab1c", "mst3k", "abc1def"])(
        "accepts the computing ID %s",
        (computingId) => {
            expect(parseUvaEmail(`${computingId}@virginia.edu`)).toEqual({
                email: `${computingId}@virginia.edu`,
                computingId,
            });
        },
    );

    it.each([
        ["another domain", "abc1de@gmail.com"],
        ["a subdomain", "abc1de@mail.virginia.edu"],
        ["a lookalike suffix", "abc1de@virginia.edu.evil.com"],
        ["a lookalike prefix", "abc1de@notvirginia.edu"],
        ["two @ signs", "abc1de@evil.com@virginia.edu"],
        ["no @", "abc1devirginia.edu"],
        ["an empty local part", "@virginia.edu"],
        ["a one-character local part", "a@virginia.edu"],
        ["a local part over 20 characters", `${"a".repeat(21)}@virginia.edu`],
        ["punctuation in the local part", "abc.1de@virginia.edu"],
        ["a plus tag", "abc1de+x@virginia.edu"],
        ["an empty string", ""],
        ["a letters-only local part", "registrar@virginia.edu"],
        ["a leading digit", "1abc@virginia.edu"],
        ["a one-letter prefix", "a1bc@virginia.edu"],
        ["a four-letter prefix", "abcd1e@virginia.edu"],
        ["two digits", "abc12de@virginia.edu"],
        ["a four-letter suffix", "abc1defg@virginia.edu"],
        ["no letters after the digit", "abc1@virginia.edu"],
        ["a trailing number", "abcdef06@virginia.edu"],
    ])("rejects %s", (_label, email) => {
        expect(parseUvaEmail(email)).toBeNull();
    });

    it("rejects non-strings", () => {
        expect(parseUvaEmail(undefined)).toBeNull();
        expect(parseUvaEmail(null)).toBeNull();
        expect(parseUvaEmail(42)).toBeNull();
    });
});
