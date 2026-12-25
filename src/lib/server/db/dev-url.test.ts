import { describe, expect, it } from "vitest";
import { databaseUrlForTool, LOCAL_DATABASE_URL } from "./dev-url";

describe("databaseUrlForTool", () => {
    it("defaults to the Compose database for local development", () => {
        expect(databaseUrlForTool({})).toBe(LOCAL_DATABASE_URL);
        expect(databaseUrlForTool({ NODE_ENV: "development" })).toBe(
            LOCAL_DATABASE_URL,
        );
    });

    it("uses an explicit database URL even outside development", () => {
        const url = "postgres://db.example.net/tcf";
        expect(
            databaseUrlForTool({ DATABASE_URL: url, NODE_ENV: "production" }),
        ).toBe(url);
    });

    it.each([{ CI: "true" }, { NODE_ENV: "production" }, { NODE_ENV: "test" }])(
        "requires an explicit target with %j",
        (env) => {
            expect(() => databaseUrlForTool(env)).toThrow(
                "DATABASE_URL is not set",
            );
        },
    );
});
