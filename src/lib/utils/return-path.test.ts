import { describe, expect, it } from "vitest";
import { localRedirectPath, returnPath, withReturnPath } from "./return-path";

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

const at = (path: string) => new URL(path, "http://localhost");

describe("returnPath", () => {
    it.each([
        ["/", "/"],
        ["/CS/2100/1?sort=highest&page=2", "/CS/2100/1?sort=highest&page=2"],
        ["/profile/reviews?/delete", "/profile/reviews"],
        ["/profile/reviews?/delete&page=2", "/profile/reviews?page=2"],
        ["/.//evil.example", "/"],
    ])("returns from %s to %s", (path, expected) =>
        expect(returnPath(at(path))).toBe(expected),
    );

    it.each([
        ["/auth/login", "/"],
        [
            "/auth/login?redirectTo=%2FCS%2F2100%3Fsort%3Dnew",
            "/CS/2100?sort=new",
        ],
        ["/auth/verify?/confirm&redirectTo=%2Fabout", "/about"],
        ["/auth/login?redirectTo=%2F%2Fevil.example", "/"],
        ["/auth/login?redirectTo=https%3A%2F%2Fevil.example", "/"],
        ["/auth/login?redirectTo=%2Fauth%2Fsignup", "/"],
        ["/auth/login?redirectTo=%2Fabout%2F..%2Fauth%2Fsignup", "/"],
    ])("keeps the existing return path on %s", (path, expected) =>
        expect(returnPath(at(path))).toBe(expected),
    );
});

describe("withReturnPath", () => {
    it.each([
        ["/auth/login", "/", "/auth/login"],
        [
            "/auth/login",
            "/CS?a=1&b=2",
            "/auth/login?redirectTo=%2FCS%3Fa%3D1%26b%3D2",
        ],
        [
            "?/confirm",
            "/auth/verify?redirectTo=%2Fabout",
            "?/confirm&redirectTo=%2Fabout",
        ],
    ])("adds the return path to %s from %s", (href, path, expected) =>
        expect(withReturnPath(href, at(path))).toBe(expected),
    );
});
