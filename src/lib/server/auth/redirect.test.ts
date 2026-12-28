import { describe, expect, it } from "vitest";
import { localRedirectPath } from "./redirect";

describe("localRedirectPath", () => {
    it.each(["/", "/CS/4102/2?sort=helpful#reviews", "/search?q=a%20b"])(
        "keeps the local path %s",
        (path) => expect(localRedirectPath(path)).toBe(path),
    );

    it.each([
        null,
        "",
        "https://evil.example/login",
        "//evil.example",
        "/\\evil.example",
        "/\t/evil.example",
        "javascript:alert(1)",
    ])("falls back to the home page for %j", (value) =>
        expect(localRedirectPath(value)).toBe("/"),
    );
});
