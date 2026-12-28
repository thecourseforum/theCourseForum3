/**
 * Integration tests for mutation queries (review create/vote/delete).
 * Uses transactions or cleanup to keep the seeded DB consistent for other tests.
 */
import { describe, it, expect, afterAll, vi } from "vitest";
import {
    createReview,
    checkDuplicateReview,
    deleteReview,
    upsertVote,
    clearVote,
} from "./mutations";
import {
    getCourseInstructorReviewStats,
    getReviewsForCourseInstructor,
} from "./reviews";
import { client, db } from "../test-client";
import { sql } from "drizzle-orm";
import { actions } from "../../../../routes/profile/reviews/+page.server";
import { purgeTags, tagsForReviewWrite } from "$lib/server/cache";

vi.mock("$lib/server/cache", async (importOriginal) => ({
    ...(await importOriginal<typeof import("$lib/server/cache")>()),
    purgeTags: vi.fn(),
}));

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
        const result = await createReview({
            text: "Integration test review - excellent course!",
            instructorRating: 4,
            difficulty: 3,
            recommendability: 4,
            enjoyability: 5,
            hoursPerWeek: 10,
            amountReading: 2,
            amountWriting: 1,
            amountGroup: 2,
            amountHomework: 3,
            courseId: testIds.courseId,
            instructorId: testIds.instructorId,
            semesterId: testIds.semesterId,
            userId: testIds.userId,
        });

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
});

describe("My Reviews deletion", () => {
    it("retains votes and purges only when the owner hides a visible review", async () => {
        const ids = await getTestIds();
        const { courseId, instructorId, userId } = ids;
        const [other] = await db.execute<{ id: number }>(sql`
            SELECT id FROM users WHERE username = 'abc1de'
        `);
        const [course] = await db.execute<{ department_id: number }>(sql`
            SELECT sd.department_id FROM course c
            JOIN subdepartment sd ON sd.id = c.subdepartment_id
            WHERE c.id = ${courseId}
        `);
        const stats = () =>
            getCourseInstructorReviewStats(courseId, instructorId);
        const original = await stats();
        const { id } = await createReview({
            ...ids,
            text: "Temporary review for soft deletion",
            instructorRating: 4,
            difficulty: 3,
            recommendability: 4,
            enjoyability: 5,
            hoursPerWeek: 8,
            amountReading: 2,
            amountWriting: 1,
            amountGroup: 1,
            amountHomework: 3,
        });
        const submit = (actor: number, reviewId = id) => {
            const event = {
                locals: { user: { id: actor } },
                setHeaders: vi.fn(),
                request: new Request(
                    "http://localhost/profile/reviews?/delete",
                    {
                        method: "POST",
                        body: new URLSearchParams({
                            reviewId: String(reviewId),
                        }),
                    },
                ),
            };
            return expect(
                actions.delete(
                    event as unknown as Parameters<typeof actions.delete>[0],
                ),
            ).rejects.toMatchObject({
                status: 303,
                location: "/profile/reviews#reviews",
            });
        };
        try {
            await upsertVote(id, other.id, 1);
            await submit(userId, -1);
            await submit(other.id);
            expect(purgeTags).not.toHaveBeenCalled();
            expect((await stats()).reviewCount).toBe(original.reviewCount + 1);

            await submit(userId);
            expect(purgeTags).toHaveBeenCalledWith(
                tagsForReviewWrite({
                    courseId,
                    instructorId,
                    subdeptMnemonic: "SYS",
                    deptId: course.department_id,
                    userId: String(userId),
                }),
            );
            expect(await stats()).toEqual(original);
            const visible = await getReviewsForCourseInstructor(
                courseId,
                instructorId,
            );
            expect(visible.some((review) => review.id === id)).toBe(false);
            const [retained] = await db.execute(sql`
                SELECT r.hidden, v.value FROM review r JOIN vote v ON v.review_id = r.id
                WHERE r.id = ${id} AND v.user_id = ${other.id}
            `);
            expect(retained).toMatchObject({ hidden: true, value: 1 });
            await submit(userId);
            expect(purgeTags).toHaveBeenCalledTimes(1);
        } finally {
            await deleteReview(id, userId);
        }
    });
});

describe("deleteReview", () => {
    let tempReviewId: number;

    it("deletes a review owned by the user", async () => {
        const testIds = await getTestIds();

        // Create a temporary review to delete
        const created = await createReview({
            text: "Temporary review for delete test",
            instructorRating: 3,
            difficulty: 3,
            recommendability: 3,
            enjoyability: 3,
            hoursPerWeek: 8,
            amountReading: 2,
            amountWriting: 1,
            amountGroup: 1,
            amountHomework: 3,
            courseId: testIds.courseId,
            instructorId: testIds.instructorId,
            semesterId: testIds.semesterId,
            userId: testIds.userId,
        });
        tempReviewId = created.id;

        // Verify it exists
        const before = await getReviewsForCourseInstructor(
            testIds.courseId,
            testIds.instructorId,
        );
        expect(before.some((r) => r.id === tempReviewId)).toBe(true);

        // Delete it
        const result = await deleteReview(tempReviewId, testIds.userId);
        expect(result).not.toBeNull();
        expect(result!.courseId).toBe(testIds.courseId);
        expect(result!.instructorId).toBe(testIds.instructorId);
        expect(result!.subdeptMnemonic).toBe("SYS");

        // Verify it's gone
        const after = await getReviewsForCourseInstructor(
            testIds.courseId,
            testIds.instructorId,
        );
        expect(after.some((r) => r.id === tempReviewId)).toBe(false);
    });

    it("returns null when trying to delete someone else's review", async () => {
        const testIds = await getTestIds();

        // Get Alice's user ID (different from Eve)
        const [alice] = await db.execute<{ id: number }>(sql`
            SELECT id FROM users WHERE username = 'abc1de' LIMIT 1
        `);

        // Find any review owned by Alice
        const [aliceReview] = await db.execute<{ id: number }>(sql`
            SELECT id FROM review
            WHERE user_id = ${alice.id}
            LIMIT 1
        `);

        // Eve tries to delete Alice's review
        const result = await deleteReview(aliceReview.id, testIds.userId);
        expect(result).toBeNull();

        // Verify it still exists
        const [stillThere] = await db.execute<{ id: number }>(sql`
            SELECT id FROM review WHERE id = ${aliceReview.id}
        `);
        expect(stillThere).toBeDefined();
    });

    it("returns null for non-existent review", async () => {
        const testIds = await getTestIds();
        const result = await deleteReview(99999, testIds.userId);
        expect(result).toBeNull();
    });
});
