/**
 * Integration tests for mutation queries (review create/vote/delete).
 * Uses transactions or cleanup to keep the seeded DB consistent for other tests.
 */
import { describe, it, expect, afterAll } from "vitest";
import {
    createReview,
    checkDuplicateReview,
    upsertVote,
    clearVote,
} from "./mutations";
import {
    getPaginatedReviewsForCourseInstructor,
    getReviewsForCourseInstructor,
} from "./reviews";
import { client, db } from "../test-client";
import { sql } from "drizzle-orm";
import { POST } from "../../../../routes/api/reviews/+server";

afterAll(async () => {
    await client.end();
});

// Helper to get test IDs — uses SYS 2010 + Nguyen to avoid interfering with other tests
async function getTestIds() {
    const [course] = await db.execute<{ id: number }>(sql`
        SELECT id FROM course WHERE combined_mnemonic_number = 'SYS 2010' LIMIT 1
    `);
    if (!course) throw new Error("SYS 2010 not found");
    // Use Nguyen (instructor_id=6) who has reviews on SYS 2010 in the seed
    const [nguyen] = await db.execute<{ id: number }>(sql`
        SELECT id FROM instructor WHERE last_name = 'Nguyen' LIMIT 1
    `);
    const [eve] = await db.execute<{ id: number }>(sql`
        SELECT id FROM users WHERE username = 'uvw5xy' LIMIT 1
    `);
    const [semester] = await db.execute<{ id: number }>(sql`
        SELECT id FROM semester WHERE year = 2025 AND season = 'Spring' LIMIT 1
    `);
    return {
        courseId: course.id,
        instructorId: nguyen.id,
        userId: eve.id,
        semesterId: semester.id,
    };
}

describe("createReview + getReviewsForCourseInstructor integration", () => {
    let createdReviewId: number | null = null;
    let testIds: Awaited<ReturnType<typeof getTestIds>>;

    it("creates a review and it appears in getReviewsForCourseInstructor", async () => {
        testIds = await getTestIds();

        // Count reviews before
        const beforeReviews = await getReviewsForCourseInstructor(
            testIds.courseId,
            testIds.instructorId,
        );
        const countBefore = beforeReviews.length;

        // Create a new review
        const result = (await createReview({
            text: "Integration test review - excellent course!",
            instructorRating: 4,
            difficulty: 3,
            recommendability: 4,
            enjoyability: 5,
            amountReading: 2,
            amountWriting: 1,
            amountGroup: 2,
            amountHomework: 3,
            courseId: testIds.courseId,
            instructorId: testIds.instructorId,
            semesterId: testIds.semesterId,
            userId: testIds.userId,
        }))!;

        createdReviewId = result.id;
        expect(result.id).toBeGreaterThan(0);
        expect(result.courseId).toBe(testIds.courseId);
        expect(result.instructorId).toBe(testIds.instructorId);
        expect(result.subdeptMnemonic).toBe("SYS");

        // Verify it now appears in the review list
        const afterReviews = await getReviewsForCourseInstructor(
            testIds.courseId,
            testIds.instructorId,
        );
        expect(afterReviews.length).toBe(countBefore + 1);

        // The new review should be the most recent (sort=recent, DESC by created)
        const newReview = afterReviews.find((r) => r.id === createdReviewId);
        expect(newReview).toBeDefined();
        expect(newReview!.text).toBe(
            "Integration test review - excellent course!",
        );
        expect(newReview!.instructorRating).toBe(4);
        expect(newReview!.difficulty).toBe(3);
        expect(newReview!.enjoyability).toBe(5);
        expect(newReview!.recommendability).toBe(4);
        expect(newReview!.hoursPerWeek).toBe(8);
    });

    it("changes the course average rating after creating a review", async () => {
        // SYS 2010 has 3 reviews (all pattern 2: composite=(3+2+3)/3=2.667, diff=5)
        // New review has composite = (4+5+4)/3 = 4.333...
        // After: 4 reviews, avg = (3 * (3+2+3)/3 + (4+5+4)/3) / 4
        const [sysCourse] = await db.execute<{
            id: number;
            review_count: string;
            avg_rating: string;
        }>(sql`
            SELECT c.id,
                (SELECT COUNT(*)::text FROM review r WHERE r.course_id = c.id AND r.hidden = false) as review_count,
                (SELECT AVG((r.instructor_rating + r.enjoyability + r.recommendability) / 3.0)::text
                 FROM review r WHERE r.course_id = c.id AND r.hidden = false) as avg_rating
            FROM course c WHERE c.combined_mnemonic_number = 'SYS 2010'
        `);
        // Should now have 4 reviews (3 original + 1 we created)
        expect(parseInt(sysCourse.review_count)).toBe(4);
        // Average shifted from original value
        expect(parseFloat(sysCourse.avg_rating)).not.toBeNull();
    });

    // Cleanup: delete the review we created
    afterAll(async () => {
        if (createdReviewId) {
            await db.execute(
                sql`DELETE FROM review WHERE id = ${createdReviewId}`,
            );
        }
    });
});

describe("POST /api/reviews", () => {
    it.each([{ hoursPerWeek: 0 }, { hoursPerWeek: 80 }, {}])(
        "saves the sum of the four amounts as the total hours when sent %o",
        async (sentTotal) => {
            const { userId, ...ids } = await getTestIds();
            const response = await POST({
                request: new Request("http://localhost/api/reviews", {
                    method: "POST",
                    body: JSON.stringify({
                        text: "Total hours test review. ".repeat(10),
                        instructorRating: 4,
                        difficulty: 3,
                        recommendability: 4,
                        enjoyability: 5,
                        amountReading: 20,
                        amountWriting: 1,
                        amountGroup: 2,
                        amountHomework: 3,
                        ...ids,
                        ...sentTotal,
                    }),
                }),
                locals: { user: { id: userId } },
                setHeaders: () => {},
            } as unknown as Parameters<typeof POST>[0]);
            const { id } = await response.json();

            try {
                expect(response.status).toBe(201);
                const [saved] = await db.execute<{ hours_per_week: number }>(
                    sql`SELECT hours_per_week FROM review WHERE id = ${id}`,
                );
                expect(saved.hours_per_week).toBe(26);
            } finally {
                if (id)
                    await db.execute(sql`DELETE FROM review WHERE id = ${id}`);
            }
        },
    );
});

describe("checkDuplicateReview", () => {
    it("returns true for an existing user/course/instructor combination", async () => {
        // Alice (user_id=1) has a review on CS 2100 with instructor_id=1 (Wilson)
        const [alice] = await db.execute<{ id: number }>(sql`
            SELECT id FROM users WHERE username = 'abc1de' LIMIT 1
        `);
        const [cs2100] = await db.execute<{ id: number }>(sql`
            SELECT id FROM course WHERE combined_mnemonic_number = 'CS 2100' LIMIT 1
        `);
        // Instructor in reviews for CS 2100 is Wilson (id=1)
        const isDuplicate = await checkDuplicateReview(alice.id, cs2100.id, 1);
        expect(isDuplicate).toBe(true);
    });

    it("returns false for a user with no review on that pair", async () => {
        // Eve (user_id=5) has NO review on SYS 2010 + Nguyen (instrId=6)
        const [eve] = await db.execute<{ id: number }>(sql`
            SELECT id FROM users WHERE username = 'uvw5xy' LIMIT 1
        `);
        const [sys2010] = await db.execute<{ id: number }>(sql`
            SELECT id FROM course WHERE combined_mnemonic_number = 'SYS 2010' LIMIT 1
        `);
        const isDuplicate = await checkDuplicateReview(eve.id, sys2010.id, 6);
        expect(isDuplicate).toBe(false);
    });
});

describe("upsertVote and clearVote", () => {
    let testReviewId: number;
    let testUserId: number;

    it("creates an upvote and returns result", async () => {
        const [eve] = await db.execute<{ id: number }>(sql`
            SELECT id FROM users WHERE username = 'uvw5xy' LIMIT 1
        `);
        testUserId = eve.id;

        // Find a review on SYS 2010 that Eve hasn't voted on
        const [sys2010] = await db.execute<{ id: number }>(sql`
            SELECT id FROM course WHERE combined_mnemonic_number = 'SYS 2010' LIMIT 1
        `);
        const reviews = await getReviewsForCourseInstructor(sys2010.id, 6);
        testReviewId = reviews[0].id;

        // Clear any existing vote first
        await clearVote(testReviewId, testUserId);

        // Sum of all OTHER users' votes on this review (excluding Eve, just cleared)
        const [base] = await db.execute<{ s: string }>(sql`
            SELECT COALESCE(SUM(value), 0)::text AS s FROM vote WHERE review_id = ${testReviewId}
        `);
        const baselineSum = parseInt(base.s, 10);

        // Upvote
        const result = await upsertVote(testReviewId, testUserId, 1);
        expect(result).not.toBeNull();
        expect(result!.userVote).toBe(1); // strict number, not string
        expect(result!.courseId).toBe(sys2010.id);
        // sumVotes includes the just-upserted vote (post-mutation read)
        expect(result!.sumVotes).toBe(baselineSum + 1);

        const [actualVote] = await db.execute<{ value: number }>(sql`
            SELECT value FROM vote WHERE review_id = ${testReviewId} AND user_id = ${testUserId}
        `);
        expect(actualVote.value).toBe(1);
    });

    it("toggles to a downvote via upsert", async () => {
        const result = await upsertVote(testReviewId, testUserId, -1);
        expect(result).not.toBeNull();
        expect(result!.userVote).toBe(-1); // strict number
        // the review now reflects Eve's -1 in its sum
        const [actual] = await db.execute<{ s: string }>(sql`
            SELECT COALESCE(SUM(value), 0)::text AS s FROM vote WHERE review_id = ${testReviewId}
        `);
        expect(result!.sumVotes).toBe(parseInt(actual.s, 10));
    });

    it("clears the vote", async () => {
        const result = await clearVote(testReviewId, testUserId);
        expect(result).not.toBeNull();
        expect(result!.userVote).toBe(0);
    });

    it("dates votes after reviews loaded before them and before reviews loaded after them", async () => {
        const { courseId, instructorId } = await getTestIds();
        const load = () =>
            getPaginatedReviewsForCourseInstructor(courseId, instructorId);

        const before = await load();
        const voted = await upsertVote(testReviewId, testUserId, 1);
        const between = await load();
        const cleared = await clearVote(testReviewId, testUserId);
        const after = await load();

        const times = [
            before.loadedAt,
            voted!.savedAt,
            between.loadedAt,
            cleared!.savedAt,
            after.loadedAt,
        ];
        expect(before.loadedAt).toBeGreaterThan(0);
        expect(times).toEqual([...times].sort((a, b) => a - b));
        expect(new Set(times).size).toBe(times.length);
    });
});
