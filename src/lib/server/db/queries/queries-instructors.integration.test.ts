import { afterAll, describe, expect, it } from "vitest";
import { getInstructorById } from "./instructors";
import { client } from "../test-client";

afterAll(async () => {
    await client.end();
});

async function instructorId(fullName: string): Promise<number> {
    const [instructor] = await client`
        SELECT id FROM instructor WHERE full_name = ${fullName}
    `;
    expect(instructor).toBeDefined();
    return instructor.id as number;
}

describe("getInstructorById recency", () => {
    it("excludes old-only courses and reports historical instructors as not teaching", async () => {
        const id = await instructorId("Historical Instructor");
        const instructor = await getInstructorById(id, { latest: false });

        expect(instructor).not.toBeNull();
        expect(instructor!.courses.total).toBe(0);
        expect(instructor!.isTeachingCurrentSemester).toBe(false);
    });

    it("keeps current teaching status on every page", async () => {
        const id = await instructorId("Pagination Instructor");
        const first = await getInstructorById(id, { latest: false, page: 1 });
        const second = await getInstructorById(id, { latest: false, page: 2 });

        expect(first).not.toBeNull();
        expect(second).not.toBeNull();
        expect(first!.courses.total).toBe(21);
        expect(first!.courses.totalPages).toBe(2);
        expect(first!.courses.items).toHaveLength(20);
        expect(
            first!.courses.items.some((course) => course.number === 9999),
        ).toBe(false);
        expect(first!.isTeachingCurrentSemester).toBe(true);
        expect(second!.courses.items.map((course) => course.number)).toEqual([
            9999,
        ]);
        expect(second!.isTeachingCurrentSemester).toBe(true);
    });

    it("keeps current teaching status when a requested page is empty", async () => {
        const id = await instructorId("Pagination Instructor");
        const instructor = await getInstructorById(id, {
            latest: true,
            page: 2,
        });

        expect(instructor).not.toBeNull();
        expect(instructor!.courses.items).toHaveLength(0);
        expect(instructor!.isTeachingCurrentSemester).toBe(true);
    });
});
