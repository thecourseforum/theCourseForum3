import { beforeEach, describe, expect, it, vi } from "vitest";
import { PgDialect } from "drizzle-orm/pg-core";
import { advancedSearch } from "./browse";

const { execute } = vi.hoisted(() => ({ execute: vi.fn() }));
vi.mock("../index", () => ({ db: { execute } }));

beforeEach(() => {
    execute.mockReset();
    execute.mockResolvedValueOnce([{ cnt: "0" }]).mockResolvedValueOnce([]);
});

describe("course-number SQL parameters", () => {
    it.each([
        ["31", "%31%"],
        ["2131", "%2131%"],
        [" 2131 ", "%2131%"],
        ["%", "%!%%"],
        ["_", "%!_%"],
        ["' OR true --", "%' OR true --%"],
    ])(
        "binds %s as a literal substring in both count and results",
        async (courseNumber, pattern) => {
            await advancedSearch({ courseNumber });
            expect(execute).toHaveBeenCalledTimes(2);
            for (const [query] of execute.mock.calls) {
                const compiled = new PgDialect().sqlToQuery(query);
                expect(compiled.sql).toMatch(
                    /c\.number::text LIKE \$\d+ ESCAPE '!'/,
                );
                expect(compiled.params).toContain(pattern);
                expect(compiled.sql).not.toContain(pattern);
            }
        },
    );

    it("does not restrict course numbers for blank input", async () => {
        await advancedSearch({ courseNumber: "   " });
        for (const [query] of execute.mock.calls) {
            expect(new PgDialect().sqlToQuery(query).sql).not.toContain(
                "c.number::text LIKE",
            );
        }
    });
});
