/**
 * Integration tests for review queries against the seeded test database.
 *
 * CS 2100 (courseIdx=0) + Wilson (instrIdx=0): 7 reviews, all pattern 0.
 *   instructorRating=5, enjoyability=5, recommendability=5, difficulty=3
 *   composite per review = (5+5+5)/3 = 5.0, sum = 15
 *
 * Reviews are ordered by 'created' timestamps:
 *   Review idx 0: 2024-01-01, idx 1: 2024-02-02, ..., idx 6: 2024-07-07
 * Vote sums on reviews 1-7: -1, 1, 1, -1, 1, 1, -1
 */
import { describe, it, expect, afterAll } from "vitest";
import {
    getReviewsForCourseInstructor,
    getCourseInstructorReviewStats,
    getPaginatedReviewsForCourseInstructor,
    getReviewsByUser,
} from "./reviews";
import { getCourseByMnemonicNumber } from "./courses";
import { client } from "../test-client";
import { db } from "../test-client";
import { sql } from "drizzle-orm";

afterAll(async () => {
    await client.end();
});

// Helper: resolve IDs from seed data
async function getCS2100Ids(): Promise<{
    courseId: number;
    instructorId: number;
}> {
    const course = await getCourseByMnemonicNumber("CS", 2100);
    if (!course) throw new Error("CS 2100 not found");
    // Wilson is instrIdx=0, get his ID from the instructor table
    const [wilson] = await db.execute<{ id: number }>(sql`
        SELECT id FROM instructor WHERE last_name = 'Wilson' AND first_name = 'James' LIMIT 1
    `);
    return { courseId: course.id, instructorId: wilson.id };
}

describe("getReviewsForCourseInstructor", () => {
    it("returns all non-hidden reviews for CS 2100 + Wilson (default: recent sort)", async () => {
        const { courseId, instructorId } = await getCS2100Ids();
        const reviews = await getReviewsForCourseInstructor(
            courseId,
            instructorId,
        );

        // 7 reviews, all non-hidden with non-empty text
        expect(reviews.length).toBe(7);

        // Default sort = recent (DESC by created)
        // Review idx 6 (created 2024-07-07) should come first
        for (let i = 0; i < reviews.length - 1; i++) {
            expect(
                new Date(reviews[i].created).getTime(),
            ).toBeGreaterThanOrEqual(
                new Date(reviews[i + 1].created).getTime(),
            );
        }

        // All have the same ratings (pattern 0)
        for (const review of reviews) {
            expect(review.instructorRating).toBe(5);
            expect(review.enjoyability).toBe(5);
            expect(review.recommendability).toBe(5);
            expect(review.difficulty).toBe(3);
            expect(review.hoursPerWeek).toBe(
                review.amountReading +
                    review.amountWriting +
                    review.amountGroup +
                    review.amountHomework,
            );
        }
    });

    it("sorts by helpful (vote sum DESC)", async () => {
        const { courseId, instructorId } = await getCS2100Ids();
        const reviews = await getReviewsForCourseInstructor(
            courseId,
            instructorId,
            "helpful",
        );

        expect(reviews.length).toBe(7);

        // Vote sums: reviews alternate between -1 and +1
        // Helpful sort = DESC by sum_votes, then DESC by created
        for (let i = 0; i < reviews.length - 1; i++) {
            if (reviews[i].sumVotes === reviews[i + 1].sumVotes) {
                expect(
                    new Date(reviews[i].created).getTime(),
                ).toBeGreaterThanOrEqual(
                    new Date(reviews[i + 1].created).getTime(),
                );
            } else {
                expect(reviews[i].sumVotes).toBeGreaterThanOrEqual(
                    reviews[i + 1].sumVotes,
                );
            }
        }
    });

    it("sorts by helpful as numbers, not text", async () => {
        const totals = [9, -2, 10, 0];
        const fixture = await client.begin(async (tx) => {
            const [department] = await tx`SELECT id FROM department LIMIT 1`;
            const [semester] =
                await tx`SELECT id FROM semester ORDER BY number DESC LIMIT 1`;
            const [user] = await tx`SELECT id FROM users LIMIT 1`;
            const [subdepartment] = await tx`
                INSERT INTO subdepartment (name, description, mnemonic, department_id)
                VALUES ('Helpful Sort Fixture', '', 'HSRT', ${department.id})
                RETURNING id
            `;
            const [course] = await tx`
                INSERT INTO course (
                    title, description, number, semester_last_taught_id,
                    subdepartment_id, combined_mnemonic_number
                ) VALUES ('Helpful Sort Fixture', '', 9877, ${semester.id}, ${subdepartment.id}, 'HSRT 9877')
                RETURNING id
            `;
            const [instructor] = await tx`
                INSERT INTO instructor (first_name, last_name, full_name, email, hidden)
                VALUES ('Helpful', 'Fixture', 'Helpful Fixture', 'helpful.fixture@example.edu', false)
                RETURNING id
            `;
            for (const total of totals) {
                const [review] = await tx`
                    INSERT INTO review (
                        text, instructor_rating, difficulty, enjoyability,
                        recommendability, hours_per_week, amount_reading,
                        amount_writing, amount_group, amount_homework,
                        created, modified, course_id, instructor_id,
                        semester_id, user_id, hidden
                    ) VALUES (
                        'Helpful fixture', 3, 3, 3, 3, 4, 1, 1, 1, 1,
                        now(), now(), ${course.id}, ${instructor.id},
                        ${semester.id}, ${user.id}, false
                    )
                    RETURNING id
                `;
                await tx`
                    INSERT INTO vote (value, review_id, user_id)
                    VALUES (${total}, ${review.id}, ${user.id})
                `;
            }
            return {
                courseId: course.id as number,
                instructorId: instructor.id as number,
                subdepartmentId: subdepartment.id as number,
            };
        });

        try {
            const all = await getReviewsForCourseInstructor(
                fixture.courseId,
                fixture.instructorId,
                "helpful",
            );
            const firstPage = await getPaginatedReviewsForCourseInstructor(
                fixture.courseId,
                fixture.instructorId,
                "helpful",
                1,
                3,
            );

            expect(all.map((review) => review.sumVotes)).toEqual([
                10, 9, 0, -2,
            ]);
            expect(firstPage.items.map((review) => review.sumVotes)).toEqual([
                10, 9, 0,
            ]);
        } finally {
            await client.begin(async (tx) => {
                await tx`
                    DELETE FROM vote WHERE review_id IN (
                        SELECT id FROM review WHERE course_id = ${fixture.courseId}
                    )
                `;
                await tx`DELETE FROM review WHERE course_id = ${fixture.courseId}`;
                await tx`DELETE FROM course WHERE id = ${fixture.courseId}`;
                await tx`DELETE FROM instructor WHERE id = ${fixture.instructorId}`;
                await tx`DELETE FROM subdepartment WHERE id = ${fixture.subdepartmentId}`;
            });
        }
    });

    it("sorts by highest (composite rating DESC)", async () => {
        const { courseId, instructorId } = await getCS2100Ids();
        const reviews = await getReviewsForCourseInstructor(
            courseId,
            instructorId,
            "highest",
        );

        expect(reviews.length).toBe(7);
        // All have the same composite (15), so tie-break is created DESC
        for (let i = 0; i < reviews.length - 1; i++) {
            expect(
                new Date(reviews[i].created).getTime(),
            ).toBeGreaterThanOrEqual(
                new Date(reviews[i + 1].created).getTime(),
            );
        }
    });

    it("sorts by lowest (composite rating ASC)", async () => {
        const { courseId, instructorId } = await getCS2100Ids();
        const reviews = await getReviewsForCourseInstructor(
            courseId,
            instructorId,
            "lowest",
        );

        expect(reviews.length).toBe(7);
        // All same composite, tie-break is created DESC
        for (let i = 0; i < reviews.length - 1; i++) {
            expect(
                new Date(reviews[i].created).getTime(),
            ).toBeGreaterThanOrEqual(
                new Date(reviews[i + 1].created).getTime(),
            );
        }
    });

    it("has correct vote sums", async () => {
        const { courseId, instructorId } = await getCS2100Ids();
        const reviews = await getReviewsForCourseInstructor(
            courseId,
            instructorId,
        );

        // Votes pattern: review 1 -> -1, review 2 -> +1, review 3 -> +1,
        // review 4 -> -1, review 5 -> +1, review 6 -> +1, review 7 -> -1
        const voteSums = reviews.map((r) => r.sumVotes);
        // All vote sums should be either -1 or 1
        for (const sum of voteSums) {
            expect(Math.abs(sum)).toBe(1);
        }
    });

    it("returns empty for a non-existent course-instructor pair", async () => {
        const reviews = await getReviewsForCourseInstructor(99999, 99999);
        expect(reviews).toHaveLength(0);
    });

    it("includes semester labels", async () => {
        const { courseId, instructorId } = await getCS2100Ids();
        const reviews = await getReviewsForCourseInstructor(
            courseId,
            instructorId,
        );

        for (const review of reviews) {
            // Format: "Season YYYY"
            expect(review.semesterLabel).toMatch(/^(Spring|Fall) \d{4}$/);
        }
    });
});

describe("getCourseInstructorReviewStats", () => {
    it("aggregates all reviews independently of the displayed page", async () => {
        const { courseId, instructorId } = await getCS2100Ids();
        const stats = await getCourseInstructorReviewStats(
            courseId,
            instructorId,
        );
        const firstPage = await getPaginatedReviewsForCourseInstructor(
            courseId,
            instructorId,
            "recent",
            1,
            3,
        );
        const secondPage = await getPaginatedReviewsForCourseInstructor(
            courseId,
            instructorId,
            "recent",
            2,
            3,
        );

        expect(stats.reviewCount).toBe(7);
        expect(stats.ratingAverages.instructor).toBe(5);
        expect(stats.ratingAverages.enjoyability).toBe(5);
        expect(stats.ratingAverages.recommendability).toBe(5);
        expect(stats.ratingAverages.difficulty).toBe(3);
        expect(stats.ratingAverages.amountReading).toBeCloseTo(18 / 7);
        expect(firstPage.items).toHaveLength(3);
        expect(secondPage.items).toHaveLength(3);
        const firstPageReadingAverage =
            firstPage.items.reduce(
                (sum, review) => sum + review.amountReading,
                0,
            ) / firstPage.items.length;
        expect(firstPageReadingAverage).not.toBeCloseTo(
            stats.ratingAverages.amountReading!,
        );
    });

    it("returns zero count and null averages for a non-existent pair", async () => {
        const stats = await getCourseInstructorReviewStats(99999, 99999);
        expect(stats.reviewCount).toBe(0);
        expect(
            Object.values(stats.ratingAverages).every(
                (value) => value === null,
            ),
        ).toBe(true);
    });

    it("includes rating-only reviews and stays independent of review sorting", async () => {
        // Keep this fixture in the isolated test database, separate from the dev seed.
        const fixture = await client.begin(async (tx) => {
            const [department] = await tx`SELECT id FROM department LIMIT 1`;
            const [semester] =
                await tx`SELECT id FROM semester ORDER BY number DESC LIMIT 1`;
            const [user] = await tx`SELECT id FROM users LIMIT 1`;
            const [subdepartment] = await tx`
                INSERT INTO subdepartment (name, description, mnemonic, department_id)
                VALUES ('Review Stats Fixture', '', 'RSTA', ${department.id})
                RETURNING id
            `;
            const [course] = await tx`
                INSERT INTO course (
                    title, description, number, semester_last_taught_id,
                    subdepartment_id, combined_mnemonic_number
                ) VALUES ('Review Stats Fixture', '', 9876, ${semester.id}, ${subdepartment.id}, 'RSTA 9876')
                RETURNING id
            `;
            const [instructor] = await tx`
                INSERT INTO instructor (first_name, last_name, full_name, email, hidden)
                VALUES ('Review', 'Fixture', 'Review Fixture', 'review.fixture@example.edu', false)
                RETURNING id
            `;
            await tx`
                INSERT INTO review (
                    text, instructor_rating, difficulty, enjoyability,
                    recommendability, hours_per_week, amount_reading,
                    amount_writing, amount_group, amount_homework,
                    created, modified, course_id, instructor_id,
                    semester_id, user_id, hidden
                )
                SELECT
                    CASE WHEN n = 12 THEN '' ELSE 'Review fixture' END,
                    CASE WHEN n > 10 THEN 5 ELSE 1 END,
                    3, CASE WHEN n > 10 THEN 5 ELSE 1 END,
                    CASE WHEN n > 10 THEN 5 ELSE 1 END,
                    4, 2, 2, 2, 2,
                    '2025-01-01'::timestamptz + n * interval '1 day',
                    '2025-01-01'::timestamptz + n * interval '1 day',
                    ${course.id}, ${instructor.id}, ${semester.id}, ${user.id},
                    n = 13
                FROM generate_series(1, 13) AS n
            `;
            return {
                courseId: course.id as number,
                instructorId: instructor.id as number,
                subdepartmentId: subdepartment.id as number,
            };
        });

        try {
            const stats = await getCourseInstructorReviewStats(
                fixture.courseId,
                fixture.instructorId,
            );
            const highest = await getPaginatedReviewsForCourseInstructor(
                fixture.courseId,
                fixture.instructorId,
                "highest",
                1,
                10,
            );
            const lowest = await getPaginatedReviewsForCourseInstructor(
                fixture.courseId,
                fixture.instructorId,
                "lowest",
                1,
                10,
            );

            // Ten low ratings, one written high rating, one high rating without text.
            // A thirteenth hidden high rating must not affect the totals.
            expect(stats.reviewCount).toBe(12);
            expect(stats.ratingAverages.instructor).toBeCloseTo(20 / 12);
            expect(stats.ratingAverages.enjoyability).toBeCloseTo(20 / 12);
            expect(stats.ratingAverages.recommendability).toBeCloseTo(20 / 12);
            expect(stats.ratingAverages.totalHours).toBe(8);
            expect(highest.total).toBe(11);
            expect(lowest.total).toBe(11);
            expect(highest.items).toHaveLength(10);
            expect(lowest.items).toHaveLength(10);
            expect(highest.items[0].instructorRating).toBe(5);
            expect(lowest.items[0].instructorRating).toBe(1);
        } finally {
            await client.begin(async (tx) => {
                await tx`DELETE FROM review WHERE course_id = ${fixture.courseId}`;
                await tx`DELETE FROM course WHERE id = ${fixture.courseId}`;
                await tx`DELETE FROM instructor WHERE id = ${fixture.instructorId}`;
                await tx`DELETE FROM subdepartment WHERE id = ${fixture.subdepartmentId}`;
            });
        }
    });
});

describe("getReviewsByUser", () => {
    it("returns user 1 (Alice, userIdx=0) reviews with summary stats", async () => {
        // Get Alice's user ID (first inserted user)
        const [alice] = await db.execute<{ id: number }>(sql`
            SELECT id FROM users WHERE username = 'abc1de' LIMIT 1
        `);

        const result = await getReviewsByUser(alice.id);

        // Alice (userIdx=0) has 26 reviews from the seed
        expect(result.total).toBe(26);
        expect(result.items.length).toBeLessThanOrEqual(result.pageSize);
        expect(result.page).toBe(1);
        expect(result.totalPages).toBe(Math.ceil(26 / 20));

        // Summary stats
        expect(result.summaryStats.totalReviews).toBe(26);
        expect(result.summaryStats.totalUpvotes).toBeGreaterThanOrEqual(0);
        expect(result.summaryStats.averageRating).not.toBeNull();

        // Each item has course and instructor info
        for (const item of result.items) {
            expect(item.course.mnemonic).toBeTruthy();
            expect(item.course.number).toBeGreaterThan(0);
            expect(item.course.href).toMatch(/^\/[A-Z]+\/\d+$/);
            expect(item.instructor.fullName).toBeTruthy();
            expect(item.semesterLabel).toMatch(/^(Spring|Fall) \d{4}$/);
        }
    });

    it("returns paginated results", async () => {
        const [alice] = await db.execute<{ id: number }>(sql`
            SELECT id FROM users WHERE username = 'abc1de' LIMIT 1
        `);

        const page1 = await getReviewsByUser(alice.id, {
            page: 1,
            pageSize: 5,
        });
        const page2 = await getReviewsByUser(alice.id, {
            page: 2,
            pageSize: 5,
        });

        expect(page1.items.length).toBe(5);
        expect(page2.items.length).toBe(5);
        expect(page1.total).toBe(26);

        // No overlap
        const ids1 = page1.items.map((i) => i.id);
        const ids2 = page2.items.map((i) => i.id);
        expect(ids1.filter((id) => ids2.includes(id))).toHaveLength(0);

        // Ordered by created DESC
        for (const page of [page1, page2]) {
            for (let i = 0; i < page.items.length - 1; i++) {
                expect(
                    new Date(page.items[i].created).getTime(),
                ).toBeGreaterThanOrEqual(
                    new Date(page.items[i + 1].created).getTime(),
                );
            }
        }
    });

    it("returns empty for a user with no reviews", async () => {
        // Use a non-existent user ID
        const result = await getReviewsByUser(99999);
        expect(result.total).toBe(0);
        expect(result.items).toHaveLength(0);
        expect(result.summaryStats.totalReviews).toBe(0);
        expect(result.summaryStats.averageRating).toBeNull();
    });
});
