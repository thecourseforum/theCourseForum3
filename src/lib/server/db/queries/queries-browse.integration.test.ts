import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { advancedSearch, type AdvancedSearchFilters } from "./browse";
import { client } from "../test-client";
import { load } from "../../../../routes/browse/+page.server";

let subjectId: number;
let instructorId: number;
let hiddenInstructorId: number;
let semesterId: number;
let historicalSemesterId: number;
const courseIds: number[] = [];
const disciplineIds: number[] = [];

beforeAll(async () => {
    // Commit fixtures atomically so the application's separate connection sees them.
    await client.begin(async (tx) => {
        const [department] = await tx`
            SELECT id FROM department ORDER BY id LIMIT 1
        `;
        const semesters = await tx`
            SELECT id FROM semester ORDER BY number DESC LIMIT 2
        `;
        semesterId = semesters[0].id;
        historicalSemesterId = semesters[1].id;

        const [subject] = await tx`
            INSERT INTO subdepartment (name, description, mnemonic, department_id)
            VALUES ('Browse filter fixtures', '', 'BFTST', ${department.id})
            RETURNING id
        `;
        subjectId = subject.id;

        for (const hidden of [false, true]) {
            const [instructor] = await tx`
                INSERT INTO instructor (first_name, last_name, full_name, email, hidden)
                VALUES ('Browse', 'Tester', 'Browse Tester', '', ${hidden})
                RETURNING id
            `;
            if (hidden) hiddenInstructorId = instructor.id;
            else instructorId = instructor.id;
        }

        const descriptions = [
            "Topics include O'Brien's 100% practical_work!",
            "A separate description.",
            "Topics include practical examples.",
            "Historical availability only.",
            "Unknown enrollment.",
            "Hidden instructor only.",
        ];

        for (const [index, description] of descriptions.entries()) {
            const [course] = await tx`
                INSERT INTO course (
                    title, description, number, semester_last_taught_id,
                    subdepartment_id, combined_mnemonic_number
                )
                VALUES (
                    ${`Browse fixture ${index + 1}`}, ${description}, ${9101 + index},
                    ${semesterId}, ${subjectId}, ${`BFTST ${9101 + index}`}
                )
                RETURNING id
            `;
            courseIds.push(course.id);
        }

        // Two matching sections must still yield one course. Course 2 has a
        // full section taught by Tester and a separate open, unassigned section.
        const sectionFixtures = [
            { course: 0, taken: 5, limit: 10, teacher: instructorId },
            { course: 0, taken: 6, limit: 10, teacher: instructorId },
            { course: 1, taken: 10, limit: 10, teacher: instructorId },
            { course: 1, taken: 5, limit: 10, teacher: null },
            { course: 2, taken: 5, limit: 10, teacher: null },
            { course: 3, taken: 10, limit: 10, teacher: null },
            {
                course: 3,
                taken: 5,
                limit: 10,
                teacher: instructorId,
                historical: true,
            },
            { course: 4, taken: null, limit: 10, teacher: null },
            { course: 4, taken: 0, limit: null, teacher: null },
            { course: 5, taken: 10, limit: 10, teacher: hiddenInstructorId },
        ];

        for (const [index, fixture] of sectionFixtures.entries()) {
            const [section] = await tx`
                INSERT INTO section (
                    sis_section_number, topic, units, section_type,
                    course_id, semester_id, section_times, cost,
                    enrollment_limit, enrollment_taken, units_min, units_max
                )
                VALUES (
                    ${990001 + index}, '', '3',
                    ${index === 0 ? "Lab" : index === 1 || index === 3 || index === 6 ? "Laboratory" : "Lecture"},
                    ${courseIds[fixture.course]},
                    ${fixture.historical ? historicalSemesterId : semesterId},
                    '', '', ${fixture.limit}, ${fixture.taken},
                    ${index === 4 ? 0 : index === 0 ? 1 : 3},
                    ${index === 0 ? 4 : index === 4 ? 0 : 3}
                )
                RETURNING id
            `;
            // Course 1's second section and Course 6 each have an early and
            // a late meeting in the same section. Course 3 has no meetings.
            if (index !== 4) {
                const meetings =
                    index === 1 || index === 9
                        ? [
                              ["09:00", "10:00"],
                              ["14:00", "15:00"],
                          ]
                        : [["09:00", "12:00"]];
                for (const [start, end] of meetings) {
                    await tx`
                        INSERT INTO section_time (
                            monday, tuesday, wednesday, thursday, friday,
                            start_time, end_time, section_id
                        ) VALUES (${index !== 3 && index !== 5}, ${index === 5},
                            ${index === 1 || index === 3}, false, false,
                            ${start}, ${end}, ${section.id})
                    `;
                }
            }
            if (fixture.teacher != null) {
                await tx`
                    INSERT INTO section_instructor (section_id, instructor_id)
                    VALUES (${section.id}, ${fixture.teacher})
                `;
            }
        }
        for (const name of [
            "Browse filter discipline A",
            "Browse filter discipline B",
        ]) {
            const [discipline] =
                await tx`INSERT INTO discipline (name) VALUES (${name}) RETURNING id`;
            disciplineIds.push(discipline.id);
        }
        for (const [courseIndex, disciplineIndex] of [
            [0, 0],
            [1, 1],
            [2, 0],
            [2, 1],
        ]) {
            await tx`INSERT INTO course_discipline (course_id, discipline_id)
                VALUES (${courseIds[courseIndex]}, ${disciplineIds[disciplineIndex]})`;
        }
        // Multiple records distinguish AVG filtering from matching any grade row.
        for (const [courseIndex, averages] of [
            [0, [3, 4]],
            [1, [2]],
            [2, [0]],
        ] as const) {
            for (const average of averages) {
                await tx`
                    INSERT INTO course_grade (
                        average, a_plus, a, a_minus, b_plus, b, b_minus,
                        c_plus, c, c_minus, total_enrolled, course_id, dfw
                    ) VALUES (${average}, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
                        ${courseIds[courseIndex]}, 0)
                `;
            }
        }
    });
});

afterAll(async () => {
    try {
        await client.begin(async (tx) => {
            if (subjectId) {
                await tx`DELETE FROM course_discipline WHERE course_id IN (
                    SELECT id FROM course WHERE subdepartment_id = ${subjectId}
                )`;
                for (const id of disciplineIds)
                    await tx`DELETE FROM discipline WHERE id = ${id}`;
                await tx`
                    DELETE FROM section_time WHERE section_id IN (
                        SELECT s.id FROM section s
                        JOIN course c ON c.id = s.course_id
                        WHERE c.subdepartment_id = ${subjectId}
                    )
                `;
                await tx`
                    DELETE FROM course_grade WHERE course_id IN (
                        SELECT id FROM course WHERE subdepartment_id = ${subjectId}
                    )
                `;
                await tx`
                    DELETE FROM section_instructor WHERE section_id IN (
                        SELECT s.id FROM section s
                        JOIN course c ON c.id = s.course_id
                        WHERE c.subdepartment_id = ${subjectId}
                    )
                `;
                await tx`
                    DELETE FROM section WHERE course_id IN (
                        SELECT id FROM course WHERE subdepartment_id = ${subjectId}
                    )
                `;
                await tx`DELETE FROM course WHERE subdepartment_id = ${subjectId}`;
                await tx`DELETE FROM subdepartment WHERE id = ${subjectId}`;
            }
            if (instructorId)
                await tx`DELETE FROM instructor WHERE id = ${instructorId}`;
            if (hiddenInstructorId)
                await tx`DELETE FROM instructor WHERE id = ${hiddenInstructorId}`;
        });
    } finally {
        await client.end();
    }
});

function search(filters: AdvancedSearchFilters = {}, page = 1, pageSize = 25) {
    return advancedSearch(
        { subdepartmentId: subjectId, ...filters },
        { page, pageSize },
    );
}

describe("advancedSearch browse filters", () => {
    it("searches descriptions case-insensitively and trims whitespace", async () => {
        const result = await search({ description: "  TOPICS INCLUDE  " });
        expect(result.items.map((course) => course.id)).toEqual([
            courseIds[0],
            courseIds[2],
        ]);
        expect(result.total).toBe(2);
    });

    it.each(["O'Brien's", "100%", "practical_work", "work!"])(
        "treats description search %s as literal text",
        async (description) => {
            const result = await search({ description });
            expect(result.items.map((course) => course.id)).toEqual([
                courseIds[0],
            ]);
            expect(result.total).toBe(1);
        },
    );

    it.each(["description", "instructor"] as const)(
        "does not interpret SQL or wildcards in %s as query syntax",
        async (field) => {
            for (const text of ["' OR true --", "%", "_"]) {
                const result = await search({ [field]: text });
                // Only the literal percent/underscore in course 1 can match.
                const expected =
                    field === "description" && text !== "' OR true --"
                        ? [courseIds[0]]
                        : [];
                expect(result.items.map((course) => course.id)).toEqual(
                    expected,
                );
                expect(result.total).toBe(expected.length);
            }
        },
    );

    it("finds visible instructors without duplicating courses or matching historical assignments", async () => {
        const result = await search({ instructor: "  bRoWsE tEsT  " });
        expect(result.items.map((course) => course.id)).toEqual([
            courseIds[0],
            courseIds[1],
        ]);
        expect(result.total).toBe(2);
    });

    it("requires available seats in the course's last-taught semester", async () => {
        const result = await search({ openSections: true });
        expect(result.items.map((course) => course.id)).toEqual(
            courseIds.slice(0, 3),
        );
        expect(result.total).toBe(3);
    });

    it("requires the matching instructor to teach the open section in the selected term", async () => {
        const result = await search({
            description: "Topics",
            instructor: "Browse Tester",
            openSections: true,
            semesterId,
        });
        expect(result.items.map((course) => course.id)).toEqual([courseIds[0]]);
        expect(result.total).toBe(1);
    });

    it("ignores blank text and a disabled open-section filter", async () => {
        const result = await search({
            description: "  ",
            instructor: " ",
            openSections: false,
        });
        expect(result.items.map((course) => course.id)).toEqual(courseIds);
        expect(result.total).toBe(6);
    });

    it("preserves filtered counts, pagination, and descending sorting", async () => {
        const filters: AdvancedSearchFilters = {
            description: "Topics",
            openSections: true,
            sort: "number",
            sortOrder: "desc",
        };
        const first = await search(filters, 1, 1);
        const second = await search(filters, 2, 1);
        expect(first.items.map((course) => course.id)).toEqual([courseIds[2]]);
        expect(second.items.map((course) => course.id)).toEqual([courseIds[0]]);
        expect(first.total).toBe(2);
        expect(second.total).toBe(2);
        expect(first.totalPages).toBe(2);
        expect(second.page).toBe(2);
    });
});

describe("semester overrides and additional browse filters", () => {
    it("includes historical sections even when the course was taught more recently", async () => {
        const result = await search({ semesterId: historicalSemesterId });
        expect(result.items.map((c) => c.id)).toEqual([courseIds[3]]);
        expect(result.total).toBe(1);
    });

    it("uses the explicitly selected semester for instructor and availability", async () => {
        const filters = { instructor: "Browse Tester", openSections: true };
        const historical = await search({
            ...filters,
            semesterId: historicalSemesterId,
        });
        expect(historical.items.map((c) => c.id)).toEqual([courseIds[3]]);
        const current = await search({ ...filters, semesterId });
        expect(current.items.map((c) => c.id)).toEqual([courseIds[0]]);
    });

    it.each([
        [{ unitsMin: 4 }, [0]],
        [{ unitsMin: 4.1 }, []],
        [{ unitsMax: 1 }, [0, 2]],
        [{ unitsMax: 0 }, [2]],
        [{ unitsMin: 0 }, [0, 1, 2, 3, 4, 5]],
        [{ unitsMin: 3.5, unitsMax: 4 }, [0]],
    ] as const)(
        "matches inclusive credit-range overlap for %j",
        async (filters, indices) => {
            const result = await search(filters);
            expect(result.items.map((c) => c.id)).toEqual(
                indices.map((i) => courseIds[i]),
            );
            expect(result.total).toBe(indices.length);
        },
    );

    it.each([
        [{ startTime: "09:00" }, [0, 1, 3, 4, 5]],
        [{ startTime: "09:01" }, [0, 5]],
        [{ endTime: "12:00" }, [0, 1, 3, 4, 5]],
        [{ endTime: "11:59" }, [0, 5]],
        [{ startTime: "10:00", endTime: "14:00" }, []],
        [
            {
                startTime: "09:00",
                endTime: "12:00",
                unitsMin: 3,
                unitsMax: 3.5,
            },
            [0, 1, 3, 4, 5],
        ],
    ] as const)(
        "requires at least one meeting of a qualifying section to fit %j",
        async (filters, indices) => {
            const result = await search(filters);
            expect(result.items.map((c) => c.id)).toEqual(
                indices.map((i) => courseIds[i]),
            );
            expect(result.total).toBe(indices.length);
        },
    );

    it.each([
        [0, [0, 1, 2]],
        [2, [0, 1]],
        [3.5, [0]],
        [3.51, []],
        [4, []],
    ] as const)(
        "filters by displayed average GPA >= %s",
        async (minGpa, indices) => {
            const result = await search({ minGpa });
            expect(result.items.map((c) => c.id)).toEqual(
                indices.map((i) => courseIds[i]),
            );
            expect(result.total).toBe(indices.length);
            for (const course of result.items)
                expect(course.averageGpa).toBeGreaterThanOrEqual(minGpa);
        },
    );

    it("combines all filters on one section and retains pagination and sorting", async () => {
        const filters: AdvancedSearchFilters = {
            semesterId,
            instructor: "Browse Tester",
            openSections: true,
            unitsMin: 1,
            unitsMax: 4,
            startTime: "09:00",
            endTime: "12:00",
            minGpa: 2,
            sort: "number",
            sortOrder: "desc",
        };
        const result = await search(filters);
        expect(result.items.map((c) => c.id)).toEqual([courseIds[0]]);
        const broader = {
            unitsMin: 0,
            unitsMax: 4,
            minGpa: 0,
            sort: "number",
            sortOrder: "desc",
        } as const;
        const first = await search(broader, 1, 1);
        const second = await search(broader, 2, 1);
        expect(first.items.map((c) => c.id)).toEqual([courseIds[2]]);
        expect(second.items.map((c) => c.id)).toEqual([courseIds[1]]);
        expect(first.total).toBe(3);
        expect(second.totalPages).toBe(3);
    });
});

async function browseUrl(query: string) {
    const url = new URL("http://localhost/browse");
    url.searchParams.set("subject", String(subjectId));
    for (const [name, value] of new URLSearchParams(query))
        url.searchParams.set(name, value);
    const result = await load({
        url,
        setHeaders: () => {},
    } as unknown as Parameters<typeof load>[0]);
    if (!result) throw new Error("Expected browse loader data");
    return result;
}

describe("browse URL validation and forwarding", () => {
    it.each([
        ["units_min=4", [0]],
        ["units_min=3&units_max=3", [0, 1, 3, 4, 5]],
        ["units_min=0&units_max=0", [2]],
        ["units_max=0", [2]],
        ["units_min=3.5&units_max=4", [0]],
        ["start_time=09:00", [0, 1, 3, 4, 5]],
        ["end_time=11:59", [0, 5]],
        ["min_gpa=3.5", [0]],
        ["min_gpa=0", [0, 1, 2]],
        [
            "units_min=&units_max=%20&start_time=&end_time=&min_gpa=",
            [0, 1, 2, 3, 4, 5],
        ],
    ] as const)("passes %s to the query", async (query, indices) => {
        const data = await browseUrl(query);
        expect(
            data.searchResults.items.map((c: { id: number }) => c.id),
        ).toEqual(indices.map((i) => courseIds[i]));
        expect(data.searchResults.total).toBe(indices.length);
    });

    it.each([
        "semester=1abc",
        "semester=0",
        "school=-1",
        "subject=NaN",
        "subject=2147483648",
        "units_min=4&units_max=3",
        "start_time=12:00&end_time=12:00",
        "start_time=13:00&end_time=12:00",
        "units_min=-1",
        "units_max=Infinity",
        "units_min=NaN",
        "units_max=3abc",
        "units_min=0x10",
        "min_gpa=-1",
        "min_gpa=4.1",
        "min_gpa=NaN",
        "start_time=24:00",
        "end_time=12:60",
        "start_time=9:00",
        "end_time=12:00:00",
        "start_time=%27%20OR%20true--",
    ])("rejects invalid URL parameters: %s", async (query) => {
        await expect(browseUrl(query)).rejects.toMatchObject({ status: 400 });
    });

    it("retains filters and sorting in pagination links", async () => {
        const data = await browseUrl(
            "units_min=1&units_max=4&start_time=09:00&end_time=12:00&min_gpa=2&sort=gpa&page=2",
        );
        const url = new URL(data.paginationBaseHref, "http://localhost");
        expect(url.searchParams.get("units_min")).toBe("1");
        expect(url.searchParams.get("units_max")).toBe("4");
        expect(url.searchParams.get("start_time")).toBe("09:00");
        expect(url.searchParams.get("end_time")).toBe("12:00");
        expect(url.searchParams.get("min_gpa")).toBe("2");
        expect(url.searchParams.get("sort")).toBe("gpa");
        expect(url.searchParams.has("page")).toBe(false);
    });
});

describe("discipline selection", () => {
    it("matches any selected discipline without duplicate courses", async () => {
        const result = await search({ disciplineIds });
        expect(result.items.map((c) => c.id)).toEqual(courseIds.slice(0, 3));
        expect(result.total).toBe(3);
        const single = await search({ disciplineIds: [disciplineIds[1]] });
        expect(single.items.map((c) => c.id)).toEqual([
            courseIds[1],
            courseIds[2],
        ]);
    });
    it("forwards every selected ID from the URL", async () => {
        const result = await browseUrl(`discipline=${disciplineIds.join(",")}`);
        expect(
            result.searchResults.items.map((c: { id: number }) => c.id),
        ).toEqual(courseIds.slice(0, 3));
        expect(result.searchResults.total).toBe(3);
    });
    it("treats an empty selection as unrestricted", async () => {
        expect((await search({ disciplineIds: [] })).total).toBe(6);
    });
    it("retains counts and sorting across pages", async () => {
        const first = await search(
            { disciplineIds, sort: "number", sortOrder: "desc" },
            1,
            1,
        );
        const second = await search(
            { disciplineIds, sort: "number", sortOrder: "desc" },
            2,
            1,
        );
        expect(first.items.map((c) => c.id)).toEqual([courseIds[2]]);
        expect(second.items.map((c) => c.id)).toEqual([courseIds[1]]);
        expect(first.total).toBe(3);
        expect(second.totalPages).toBe(3);
    });
    it.each(["1abc", "-1", "0", "1,,2", "1)%20OR%20true--"])(
        "rejects invalid discipline IDs: %s",
        async (value) => {
            await expect(
                browseUrl(`discipline=${value}`),
            ).rejects.toMatchObject({ status: 400 });
        },
    );
});

describe("component and weekday review fixes", () => {
    it("matches Lab and Laboratory case-insensitively and trims whitespace", async () => {
        const result = await search({ component: "  lAb  " });
        expect(result.items.map((c) => c.id)).toEqual([
            courseIds[0],
            courseIds[1],
        ]);
        expect(result.total).toBe(2);
    });

    it.each(["%", "_", "' OR true --"])(
        "treats component %s literally",
        async (component) => {
            expect((await search({ component })).total).toBe(0);
        },
    );

    it("uses any selected weekday, including Monday-only, Wednesday-only and both", async () => {
        const result = await search({ days: ["monday", "wednesday"] });
        expect(result.items.map((c) => c.id)).toEqual([
            courseIds[0],
            courseIds[1],
            courseIds[4],
            courseIds[5],
        ]);
        expect(result.total).toBe(4);
        const wednesday = await search({ days: ["wednesday"] });
        expect(wednesday.items.map((c) => c.id)).toEqual([
            courseIds[0],
            courseIds[1],
        ]);
    });

    it("excludes a historical weekday match unless its term is selected", async () => {
        const historical = await search({
            days: ["monday"],
            semesterId: historicalSemesterId,
        });
        expect(historical.items.map((c) => c.id)).toEqual([courseIds[3]]);
        expect(historical.total).toBe(1);
        const current = await search({ days: ["monday"], semesterId });
        expect(current.items.map((c) => c.id)).not.toContain(courseIds[3]);
    });

    it("requires component, weekday, instructor and availability on the same section", async () => {
        const result = await search({
            component: "lab",
            days: ["wednesday"],
            instructor: "Browse Tester",
            openSections: true,
            semesterId,
        });
        expect(result.items.map((c) => c.id)).toEqual([courseIds[0]]);
        expect(result.total).toBe(1);
        // Course 1 has open labs, but only a full Lecture taught by Tester.
        const lecture = await search({
            component: "lecture",
            openSections: true,
            days: ["wednesday"],
        });
        expect(lecture.total).toBe(0);
    });

    it("forwards component and weekdays from the URL and preserves pagination", async () => {
        const data = await browseUrl(
            "component=LaB&days=monday,wednesday&sort=number",
        );
        expect(
            data.searchResults.items.map((c: { id: number }) => c.id),
        ).toEqual([courseIds[0], courseIds[1]]);
        const filters: AdvancedSearchFilters = {
            component: "lab",
            days: ["monday", "wednesday"],
            sort: "number",
            sortOrder: "desc",
        };
        const first = await search(filters, 1, 1);
        const second = await search(filters, 2, 1);
        expect(first.items.map((c) => c.id)).toEqual([courseIds[1]]);
        expect(second.items.map((c) => c.id)).toEqual([courseIds[0]]);
        expect(first.total).toBe(2);
        expect(second.totalPages).toBe(2);
        const url = new URL(data.paginationBaseHref, "http://localhost");
        expect(url.searchParams.get("component")).toBe("LaB");
        expect(url.searchParams.get("days")).toBe("monday,wednesday");
    });

    it("ignores blank component input and unknown weekday names safely", async () => {
        expect(
            (
                await search({
                    component: "  ",
                    days: ["monday) OR true --", "__proto__"],
                })
            ).total,
        ).toBe(6);
        const mixed = await search({
            days: ["wednesday", "unknown", "wednesday"],
        });
        expect(mixed.items.map((c) => c.id)).toEqual([
            courseIds[0],
            courseIds[1],
        ]);
    });
});

describe("browse sorting and existing catalog filters", () => {
    it("applies the selected school and subject together", async () => {
        const [row] =
            await client`SELECT d.school_id FROM subdepartment sd JOIN department d ON d.id = sd.department_id WHERE sd.id = ${subjectId}`;
        expect((await search({ schoolId: row.school_id })).total).toBe(6);
        const [other] =
            await client`SELECT id FROM school WHERE id != ${row.school_id} LIMIT 1`;
        expect((await search({ schoolId: other.id })).total).toBe(0);
    });

    it("sorts GPA high to low through the URL, keeping missing grades last", async () => {
        const data = await browseUrl("sort=gpa");
        expect(
            data.searchResults.items.map((c: { id: number }) => c.id),
        ).toEqual([
            courseIds[0],
            courseIds[1],
            courseIds[2],
            courseIds[3],
            courseIds[4],
            courseIds[5],
        ]);
        expect(
            data.searchResults.items.map(
                (c: { averageGpa: number | null }) => c.averageGpa,
            ),
        ).toEqual([3.5, 2, 0, null, null, null]);
    });

    it("uses stable ordering for equal ratings across pages", async () => {
        // Fixtures have no reviews: every rating is null and must tie-break by ID.
        const result = await search({ sort: "rating", sortOrder: "desc" });
        expect(result.items.map((c) => c.id)).toEqual(courseIds);
        const first = await search({ sort: "rating", sortOrder: "desc" }, 1, 2);
        const second = await search(
            { sort: "rating", sortOrder: "desc" },
            2,
            2,
        );
        expect(first.items.map((c) => c.id)).toEqual(courseIds.slice(0, 2));
        expect(second.items.map((c) => c.id)).toEqual(courseIds.slice(2, 4));
    });
});

describe("literal course-number matching", () => {
    let numberSubjectId: number;
    const numberCourseIds: number[] = [];
    beforeAll(async () => {
        await client.begin(async (tx) => {
            const [parent] =
                await tx`SELECT department_id FROM subdepartment WHERE id = ${subjectId}`;
            const [subject] =
                await tx`INSERT INTO subdepartment (name, description, mnemonic, department_id)
                VALUES ('Course number fixtures', '', 'NUMTS', ${parent.department_id}) RETURNING id`;
            numberSubjectId = subject.id;
            for (const number of [2100, 2131, 3100, 3120, 4310]) {
                const [course] = await tx`INSERT INTO course (
                    title, description, number, semester_last_taught_id, subdepartment_id, combined_mnemonic_number
                ) VALUES ('2131 appears in every title', '', ${number}, ${semesterId},
                    ${numberSubjectId}, ${`NUMTS ${number}`}) RETURNING id`;
                numberCourseIds.push(course.id);
            }
        });
    });
    afterAll(async () => {
        if (numberSubjectId) {
            await client`DELETE FROM course WHERE subdepartment_id = ${numberSubjectId}`;
            await client`DELETE FROM subdepartment WHERE id = ${numberSubjectId}`;
        }
    });

    it.each([
        ["31", [1, 2, 3, 4]],
        ["2131", [1]],
        [" 2131 ", [1]],
        ["2100", [0]],
        ["9999", []],
        ["%", []],
        ["_", []],
        ["' OR true --", []],
        ["  ", [0, 1, 2, 3, 4]],
    ] as const)(
        "matches course-number substring %s literally",
        async (courseNumber, indices) => {
            const result = await advancedSearch({
                subdepartmentId: numberSubjectId,
                courseNumber,
            });
            expect(result.items.map((c) => c.id)).toEqual(
                indices.map((index) => numberCourseIds[index]),
            );
            expect(result.total).toBe(indices.length);
        },
    );

    it("forwards the URL filter and preserves sorting and pagination", async () => {
        const data = await browseUrl(
            `subject=${numberSubjectId}&course_number=2131`,
        );
        expect(
            data.searchResults.items.map((c: { id: number }) => c.id),
        ).toEqual([numberCourseIds[1]]);
        const filters: AdvancedSearchFilters = {
            subdepartmentId: numberSubjectId,
            courseNumber: "31",
            sort: "number",
            sortOrder: "desc",
        };
        const first = await advancedSearch(filters, { page: 1, pageSize: 2 });
        const second = await advancedSearch(filters, { page: 2, pageSize: 2 });
        expect(first.items.map((c) => c.id)).toEqual([
            numberCourseIds[4],
            numberCourseIds[3],
        ]);
        expect(second.items.map((c) => c.id)).toEqual([
            numberCourseIds[2],
            numberCourseIds[1],
        ]);
        expect(first.total).toBe(4);
        expect(second.totalPages).toBe(2);
    });
});
