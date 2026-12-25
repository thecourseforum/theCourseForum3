import { describe, expect, it } from "vitest";
import { localRedirectPath } from "./redirect";

describe("localRedirectPath", () => {
    it.each(["/", "/CS/4102/2?sort=helpful#reviews", "/search?q=a%20b"])(
        "keeps the local path %s",
        (path) => expect(localRedirectPath(path)).toBe(path),
    );

    it.each([
        ["/browse/./CS/../APMA", "/browse/APMA"],
        ["/search?q=a b", "/search?q=a%20b"],
        ["/br\towse\n", "/browse"],
        ["/%2F/example", "/%2F/example"],
        ["/search?q=//evil.example", "/search?q=//evil.example"],
    ])("normalises the local path %j to %s", (value, path) =>
        expect(localRedirectPath(value)).toBe(path),
    );

    it.each([
        null,
        "",
        "https://evil.example/login",
        "//evil.example",
        "/\\evil.example",
        "/\t/evil.example",
        "/\n/evil.example",
        "/\r\\evil.example",
        "///evil.example",
        "/.//evil.example/",
        "/./\\evil.example",
        "/%2e//evil.example",
        "/browse/..//evil.example",
        "/browse/%2E%2e//evil.example",
        "/.\t//evil.example",
        "//[",
        "browse",
        "javascript:alert(1)",
    ])("falls back to the home page for %j", (value) =>
        expect(localRedirectPath(value)).toBe("/"),
    );
});
