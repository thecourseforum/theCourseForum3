/**
 * Integration tests for course queries against the seeded test database.
 *
 * Expected values are computed from the deterministic seed script (scripts/seed.ts).
 * The seed generates all CS 2100 reviews with pattern 0:
 *   instructorRating=5, enjoyability=5, recommendability=5, difficulty=3
 *   composite = (5+5+5)/3 = 5.0
 */
import { describe, it, expect, afterAll } from "vitest";
import {
    getCourseById,
    getCourseByMnemonicNumber,
    getCourseInstructors,
    listCoursesBySubdepartment,
} from "./courses";
import { client } from "../test-client";

afterAll(async () => {
    await client.end();
});

describe("getCourseById", () => {
    it("returns the subject and number of a course", async () => {
        const course = await getCourseByMnemonicNumber("CS", 2100);

        expect(await getCourseById(course!.id)).toEqual({
            mnemonic: "CS",
            number: 2100,
        });
    });

    it("returns null for an unknown id", async () => {
        expect(await getCourseById(999999)).toBeNull();
    });
});

describe("getCourseByMnemonicNumber", () => {
    it("returns CS 2100 with correct computed averages", async () => {
        const course = await getCourseByMnemonicNumber("CS", 2100);

        expect(course).not.toBeNull();
        expect(course!.title).toBe("Data Structures and Algorithms 1");
        expect(course!.mnemonic).toBe("CS");
        expect(course!.number).toBe(2100);
        expect(course!.combinedMnemonicNumber).toBe("CS 2100");

        // Subdepartment / Department / School
        expect(course!.subdepartment.mnemonic).toBe("CS");
        expect(course!.subdepartment.name).toBe("Computer Science");
        expect(course!.department.name).toBe("Computer Science");
        expect(course!.school.name).toBe(
            "School of Engineering and Applied Science",
        );

        // Semester last taught: semIdx=5 -> Fall 2025
        expect(course!.semesterLastTaught.season).toBe("Fall");
        expect(course!.semesterLastTaught.year).toBe(2025);
        expect(course!.semesterLastTaught.label).toBe("Fall 2025");

        // All 7 reviews use pattern 0: composite = (5+5+5)/3 = 5.0
        expect(course!.ratingCount).toBe(7);
        expect(course!.averageRating).toBeCloseTo(5.0, 4);
        expect(course!.averageDifficulty).toBeCloseTo(3.0, 4);

        // GPA from course_grade: pattern 0 -> avg = 3.45
        expect(course!.averageGpa).toBeCloseTo(3.45, 4);
    });

    it("returns CS 2150 with correct averages", async () => {
        const course = await getCourseByMnemonicNumber("CS", 2150);

        expect(course).not.toBeNull();
        expect(course!.title).toBe("Data Structures and Algorithms 2");
        // All 7 reviews use pattern 9: rating=4, enjoy=4, rec=4, diff=2
        // composite = (4+4+4)/3 = 4.0
        expect(course!.ratingCount).toBe(7);
        expect(course!.averageRating).toBeCloseTo(4.0, 4);
        expect(course!.averageDifficulty).toBeCloseTo(2.0, 4);
        // GPA: course grade pattern 1 -> avg = 3.05
        expect(course!.averageGpa).toBeCloseTo(3.05, 4);
    });

    it("returns CS 2130 with pattern 8 averages", async () => {
        const course = await getCourseByMnemonicNumber("CS", 2130);

        expect(course).not.toBeNull();
        // Pattern 8: rating=1, enjoy=1, rec=1, diff=5 -> composite = 1.0
        expect(course!.ratingCount).toBe(7);
        expect(course!.averageRating).toBeCloseTo(1.0, 4);
        expect(course!.averageDifficulty).toBeCloseTo(5.0, 4);
    });

    it("returns null for a non-existent course", async () => {
        const course = await getCourseByMnemonicNumber("CS", 9999);
        expect(course).toBeNull();
    });

    it("is case-insensitive on mnemonic", async () => {
        const course = await getCourseByMnemonicNumber("cs", 2100);
        expect(course).not.toBeNull();
        expect(course!.mnemonic).toBe("CS");
    });
});

describe("getCourseInstructors", () => {
    it("excludes instructors whose only section is older than five years", async () => {
        const course = await getCourseByMnemonicNumber("CS", 2100);
        expect(course).not.toBeNull();

        const instructors = await getCourseInstructors(course!.id, false);

        expect(instructors.some((i) => i.lastName === "Wilson")).toBe(true);
        expect(
            instructors.some((i) => i.fullName === "Historical Instructor"),
        ).toBe(false);
    });

    it("returns instructors for CS 2100 with per-pair averages", async () => {
        // First get the course ID
        const course = await getCourseByMnemonicNumber("CS", 2100);
        expect(course).not.toBeNull();

        const instructors = await getCourseInstructors(course!.id, false);

        // CS 2100 has sections with instrIdx=0 (Wilson) in semesters 3,4,5
        // and instrIdx=1 (Garcia) in semester 2 (from sectionDefs[31])
        expect(instructors.length).toBeGreaterThanOrEqual(1);

        // Wilson should be present with the most recent semester
        const wilson = instructors.find((i) => i.lastName === "Wilson");
        expect(wilson).toBeDefined();
        expect(wilson!.fullName).toBe("James Wilson");
        expect(wilson!.semesterLastTaught).toBe("Fall 2025");

        // Wilson's rating for CS 2100: all 7 reviews have composite 5.0
        expect(wilson!.rating).toBeCloseTo(5.0, 4);
        expect(wilson!.difficulty).toBeCloseTo(3.0, 4);
        // GPA from course_instructor_grade: pattern (0+0)%5=0 -> 3.45
        expect(wilson!.gpa).toBeCloseTo(3.45, 4);

        // Garcia should also be present (taught CS 2100 in Spring 2023)
        const garcia = instructors.find((i) => i.lastName === "Garcia");
        expect(garcia).toBeDefined();
        expect(garcia!.fullName).toBe("Maria Garcia");
    });

    it("returns instructors ordered by most recent semester desc", async () => {
        const course = await getCourseByMnemonicNumber("CS", 2100);
        const instructors = await getCourseInstructors(course!.id, false);

        // Wilson taught most recently (Fall 2025), Garcia earlier (Spring 2023)
        if (instructors.length >= 2) {
            const wilsonIdx = instructors.findIndex(
                (i) => i.lastName === "Wilson",
            );
            const garciaIdx = instructors.findIndex(
                (i) => i.lastName === "Garcia",
            );
            expect(wilsonIdx).toBeLessThan(garciaIdx);
        }
    });

    it("uses the global current semester for latest mode", async () => {
        const course = await getCourseByMnemonicNumber("CS", 2130);
        expect(course).not.toBeNull();

        // CS 2130 was last taught in Spring 2025; the current semester is Fall 2025.
        expect(await getCourseInstructors(course!.id, true)).toHaveLength(0);
        expect(await getCourseInstructors(course!.id, false)).toHaveLength(1);
    });
});

describe("listCoursesBySubdepartment", () => {
    it("excludes old-only courses in both recency modes", async () => {
        const latest = await listCoursesBySubdepartment("PAG", {
            latest: true,
        });
        const fiveYears = await listCoursesBySubdepartment("PAG", {
            latest: false,
        });

        expect(latest.items.map((course) => course.number)).toEqual([9999]);
        expect(fiveYears.total).toBe(21);
        expect(fiveYears.items.some((course) => course.number === 9000)).toBe(
            false,
        );
    });

    it("returns all CS courses paginated", async () => {
        const result = await listCoursesBySubdepartment("CS", {
            latest: false,
        });

        // CS subdepartment has 11 courses (indices 0-7 and 22-24)
        expect(result.total).toBe(11);
        expect(result.page).toBe(1);
        expect(result.pageSize).toBe(25);
        expect(result.totalPages).toBe(1);
        expect(result.items.length).toBe(11);

        // Ordered by number ascending
        const numbers = result.items.map((c) => c.number);
        expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
    });

    it("has correct computed averages per course", async () => {
        const result = await listCoursesBySubdepartment("CS", {
            latest: false,
        });

        // Find CS 2150 in the list (unaffected by mutation tests)
        const cs2150 = result.items.find((c) => c.number === 2150);
        expect(cs2150).toBeDefined();
        expect(cs2150!.averageRating).toBeCloseTo(4.0, 4);
        expect(cs2150!.averageDifficulty).toBeCloseTo(2.0, 4);
        expect(cs2150!.averageGpa).toBeCloseTo(3.05, 4);
        expect(cs2150!.href).toBe("/CS/2150");

        // Also verify CS 2130 (pattern 8: composite 1.0, difficulty 5.0)
        const cs2130 = result.items.find((c) => c.number === 2130);
        expect(cs2130).toBeDefined();
        expect(cs2130!.averageRating).toBeCloseTo(1.0, 4);
        expect(cs2130!.averageDifficulty).toBeCloseTo(5.0, 4);
    });

    it("supports pagination", async () => {
        const result = await listCoursesBySubdepartment("CS", {
            page: 1,
            pageSize: 3,
            latest: false,
        });

        expect(result.items.length).toBe(3);
        expect(result.total).toBe(11);
        expect(result.totalPages).toBe(4); // ceil(11/3) = 4
        expect(result.page).toBe(1);

        const page2 = await listCoursesBySubdepartment("CS", {
            page: 2,
            pageSize: 3,
            latest: false,
        });
        expect(page2.items.length).toBe(3);
        expect(page2.page).toBe(2);

        // No overlap between pages
        const page1Ids = result.items.map((c) => c.id);
        const page2Ids = page2.items.map((c) => c.id);
        expect(page1Ids.filter((id) => page2Ids.includes(id))).toHaveLength(0);
    });

    it("returns empty for non-existent mnemonic", async () => {
        const result = await listCoursesBySubdepartment("ZZZZ");
        expect(result.total).toBe(0);
        expect(result.items).toHaveLength(0);
    });
});
