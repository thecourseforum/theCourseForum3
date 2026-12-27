/**
 * Integration tests for search queries against the seeded test database.
 * Exercises pg_trgm GIN indexes end-to-end.
 */
import { describe, it, expect, afterAll } from "vitest";
import {
    searchCourses,
    searchInstructors,
    searchSubdepartments,
    searchAll,
} from "./search";
import { client } from "../test-client";

afterAll(async () => {
    await client.end();
});

describe("searchCourses", () => {
    it("finds CS courses when searching 'CS'", async () => {
        const results = await searchCourses("CS");

        expect(results.length).toBeGreaterThan(0);
        // All results should have "CS" in their mnemonic or title
        for (const r of results) {
            const matchesMnemonic = r.mnemonic === "CS";
            const matchesTitle =
                r.title.toLowerCase().includes("cs") ||
                r.combinedMnemonicNumber.includes("CS");
            expect(matchesMnemonic || matchesTitle).toBe(true);
        }

        // Results are ordered by similarity DESC
        for (let i = 0; i < results.length - 1; i++) {
            expect(results[i].similarity).toBeGreaterThanOrEqual(
                results[i + 1].similarity,
            );
        }
    });

    it("finds 'Data Structures' courses when searching by title", async () => {
        const results = await searchCourses("Data Structures");

        expect(results.length).toBeGreaterThan(0);
        // Should include CS 2100 and CS 2150
        const titles = results.map((r) => r.title);
        expect(titles.some((t) => t.includes("Data Structures"))).toBe(true);
    });

    it("finds CS 2100 when searching 'CS 2100'", async () => {
        const results = await searchCourses("CS 2100");

        expect(results.length).toBeGreaterThan(0);
        const cs2100 = results.find(
            (r) => r.mnemonic === "CS" && r.number === 2100,
        );
        expect(cs2100).toBeDefined();
        expect(cs2100!.href).toBe("/CS/2100");
        expect(cs2100!.averageRating).toBeCloseTo(5.0, 1);
    });

    it("returns empty for a no-match query", async () => {
        const results = await searchCourses("xyzzyplugh");
        expect(results).toHaveLength(0);
    });

    it("returns empty for empty string", async () => {
        const results = await searchCourses("");
        expect(results).toHaveLength(0);
    });

    it("respects the limit option", async () => {
        const results = await searchCourses("CS", { limit: 3 });
        expect(results.length).toBeLessThanOrEqual(3);
    });

    it("includes computed averages", async () => {
        const results = await searchCourses("CS 2100");
        const cs2100 = results.find(
            (r) => r.mnemonic === "CS" && r.number === 2100,
        );
        expect(cs2100).toBeDefined();
        // CS 2100: avgRating=5.0, avgDifficulty=3.0, avgGpa=3.45
        expect(cs2100!.averageRating).toBeCloseTo(5.0, 4);
        expect(cs2100!.averageDifficulty).toBeCloseTo(3.0, 4);
        expect(cs2100!.averageGpa).toBeCloseTo(3.45, 4);
    });

    it("includes the description and the semester each course was last taught", async () => {
        const results = await searchCourses("CS 2100");
        const cs2100 = results.find(
            (r) => r.mnemonic === "CS" && r.number === 2100,
        );
        expect(cs2100).toBeDefined();
        expect(cs2100!.semesterLastTaught).toBe("Fall 2025");
        expect(cs2100!.description).toBeTruthy();
    });
});

describe("searchInstructors", () => {
    it("finds Wilson when searching 'Wilson'", async () => {
        const results = await searchInstructors("Wilson");

        expect(results.length).toBeGreaterThan(0);
        const wilson = results.find((r) => r.lastName === "Wilson");
        expect(wilson).toBeDefined();
        expect(wilson!.fullName).toBe("James Wilson");
        expect(wilson!.href).toMatch(/^\/instructor\/\d+$/);
    });

    it("finds instructors by first name", async () => {
        const results = await searchInstructors("Maria");

        expect(results.length).toBeGreaterThan(0);
        const garcia = results.find((r) => r.firstName === "Maria");
        expect(garcia).toBeDefined();
        expect(garcia!.lastName).toBe("Garcia");
    });

    it("returns results ordered by similarity", async () => {
        const results = await searchInstructors("Garcia");

        for (let i = 0; i < results.length - 1; i++) {
            expect(results[i].similarity).toBeGreaterThanOrEqual(
                results[i + 1].similarity,
            );
        }
    });

    it("returns empty for no match", async () => {
        const results = await searchInstructors("Zzzzxylophone");
        expect(results).toHaveLength(0);
    });

    it("includes computed averages for instructors", async () => {
        const results = await searchInstructors("Wilson");
        const wilson = results.find((r) => r.lastName === "Wilson");
        expect(wilson).toBeDefined();
        // Wilson has reviews on CS 2100 (7 @ 5.0), CS 2150 (7 @ 4.0),
        // CS 2130 (7 @ 1.0), MATH 1310 (5 @ 2.667) = 26 total reviews.
        // Due to seed script indexing sectionDefs by position (not courseIdx).
        // Verified from DB: avg_rating = 3.205128...
        expect(wilson!.averageRating).toBeCloseTo(3.2051, 3);
    });
});

describe("searchSubdepartments", () => {
    it("finds Computer Science when searching 'CS'", async () => {
        const results = await searchSubdepartments("CS");

        expect(results.length).toBeGreaterThan(0);
        const cs = results.find((r) => r.mnemonic === "CS");
        expect(cs).toBeDefined();
        expect(cs!.name).toBe("Computer Science");
        expect(cs!.departmentName).toBe("Computer Science");
        expect(cs!.href).toBe("/CS");
    });

    it("finds by full name", async () => {
        const results = await searchSubdepartments("Mathematics");

        expect(results.length).toBeGreaterThan(0);
        const math = results.find((r) => r.mnemonic === "MATH");
        expect(math).toBeDefined();
    });

    it("returns empty for no match", async () => {
        const results = await searchSubdepartments("xyzzyplugh");
        expect(results).toHaveLength(0);
    });
});

describe("searchAll", () => {
    it("returns grouped results for a general query", async () => {
        const results = await searchAll("CS");

        expect(results.courses.length).toBeGreaterThan(0);
        // CS subdepartment should also match
        expect(results.subdepartments.length).toBeGreaterThan(0);
    });

    it("returns instructor results for an instructor name", async () => {
        const results = await searchAll("Wilson");

        expect(results.instructors.length).toBeGreaterThan(0);
        expect(results.instructors.some((i) => i.lastName === "Wilson")).toBe(
            true,
        );
    });

    it("returns empty for no-match query", async () => {
        const results = await searchAll("xyzzyplugh");
        expect(results.courses).toHaveLength(0);
        expect(results.instructors).toHaveLength(0);
        expect(results.subdepartments).toHaveLength(0);
    });

    it("respects per-category limits", async () => {
        const results = await searchAll("CS", {
            courseLimit: 2,
            instructorLimit: 1,
            subdeptLimit: 1,
        });

        expect(results.courses.length).toBeLessThanOrEqual(2);
        expect(results.instructors.length).toBeLessThanOrEqual(1);
        expect(results.subdepartments.length).toBeLessThanOrEqual(1);
    });
});
