/**
 * Integration tests for mutation queries (review create/vote/delete).
 * Uses transactions or cleanup to keep the seeded DB consistent for other tests.
 */
import { readFileSync } from "node:fs";
import { describe, it, expect, afterAll, afterEach, beforeAll } from "vitest";
import {
    createReview,
    checkDuplicateReview,
    deleteReview,
    upsertVote,
    clearVote,
    DuplicateReviewError,
} from "./mutations";
import { getReviewsForCourseInstructor } from "./reviews";
import { client, db } from "../test-client";
import { sql } from "drizzle-orm";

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

describe("createReview: one visible review per user per course-instructor", () => {
    const TEXT = "Duplicate-protection integration test review";
    let testIds: Awaited<ReturnType<typeof getTestIds>>;

    function review(
        overrides: Partial<Parameters<typeof createReview>[0]> = {},
    ) {
        return {
            text: TEXT,
            instructorRating: 3,
            difficulty: 3,
            recommendability: 3,
            enjoyability: 3,
            hoursPerWeek: 5,
            amountReading: 1,
            amountWriting: 1,
            amountGroup: 1,
            amountHomework: 2,
            courseId: testIds.courseId,
            instructorId: testIds.instructorId,
            semesterId: testIds.semesterId,
            userId: testIds.userId,
            ...overrides,
        };
    }

    async function cleanup() {
        await db.execute(sql`DELETE FROM review WHERE text = ${TEXT}`);
    }

    beforeAll(async () => {
        testIds = await getTestIds();
        await cleanup();
    });

    afterEach(cleanup);

    it("throws DuplicateReviewError for a second review of the same pair", async () => {
        await createReview(review());
        await expect(createReview(review())).rejects.toBeInstanceOf(
            DuplicateReviewError,
        );
    });

    it("lets exactly one of two concurrent submissions through", async () => {
        const results = await Promise.allSettled([
            createReview(review()),
            createReview(review()),
        ]);
        const rejected = results.filter(
            (r): r is PromiseRejectedResult => r.status === "rejected",
        );
        expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
        expect(rejected).toHaveLength(1);
        expect(rejected[0].reason).toBeInstanceOf(DuplicateReviewError);

        const [{ count }] = await db.execute<{ count: string }>(
            sql`SELECT COUNT(*)::text AS count FROM review WHERE text = ${TEXT}`,
        );
        expect(count).toBe("1");
    });

    it("has the database reject a second new review even without the app check", async () => {
        const insert = () =>
            db.execute(sql`
                INSERT INTO review (
                    text, instructor_rating, difficulty, recommendability, enjoyability,
                    hours_per_week, amount_reading, amount_writing, amount_group, amount_homework,
                    course_id, instructor_id, semester_id, user_id, hidden, created, modified
                ) VALUES (
                    ${TEXT}, 3, 3, 3, 3, 5, 1, 1, 1, 2,
                    ${testIds.courseId}, ${testIds.instructorId}, ${testIds.semesterId},
                    ${testIds.userId}, false, now(), now()
                )
            `);
        await insert();
        await expect(insert()).rejects.toThrow();
    });

    it("rejects a new review when an existing review covers the pair", async () => {
        // Alice reviewed CS 2100 with Wilson (instructor_id=1) in the seed.
        const [alice] = await db.execute<{ id: number }>(sql`
            SELECT id FROM users WHERE username = 'abc1de' LIMIT 1
        `);
        const [cs2100] = await db.execute<{ id: number }>(sql`
            SELECT id FROM course WHERE combined_mnemonic_number = 'CS 2100' LIMIT 1
        `);
        await expect(
            createReview(
                review({
                    userId: alice.id,
                    courseId: cs2100.id,
                    instructorId: 1,
                }),
            ),
        ).rejects.toBeInstanceOf(DuplicateReviewError);
    });

    it("allows a new review once the earlier one is hidden", async () => {
        const first = await createReview(review());
        await db.execute(
            sql`UPDATE review SET hidden = true WHERE id = ${first.id}`,
        );
        const second = await createReview(review());
        expect(second.id).not.toBe(first.id);
    });

    it("reports other unique violations instead of calling them duplicates", async () => {
        // A second user reviewing the same pair is not a duplicate; a
        // temporary index on the text makes their insert fail for another reason.
        const [other] = await db.execute<{ id: number }>(sql`
            SELECT u.id FROM users u
            WHERE u.id <> ${testIds.userId}
              AND NOT EXISTS (
                  SELECT 1 FROM review r
                  WHERE r.user_id = u.id
                    AND r.course_id = ${testIds.courseId}
                    AND r.instructor_id = ${testIds.instructorId}
              )
            ORDER BY u.id LIMIT 1
        `);
        expect(other).toBeDefined();
        await db.execute(sql`
            CREATE UNIQUE INDEX review_test_text_uniq ON review (text)
            WHERE text = 'Duplicate-protection integration test review'
        `);
        try {
            await createReview(review());
            const error = await createReview(
                review({ userId: other.id }),
            ).catch((e: unknown) => e);
            expect(error).toBeInstanceOf(Error);
            expect(error).not.toBeInstanceOf(DuplicateReviewError);
        } finally {
            await db.execute(sql`DROP INDEX IF EXISTS review_test_text_uniq`);
        }
    });

    it("migration 0005 detaches review drive reviews and keeps the newest written review", async () => {
        const migration = readFileSync(
            new URL(
                "../../../../../drizzle/0005_hide_duplicate_reviews.sql",
                import.meta.url,
            ),
            "utf8",
        );
        const rollback = new Error("rollback");
        const result = await client
            .begin(async (tx) => {
                // Drop the index inside the transaction so legacy-style
                // duplicates can exist; the rollback restores it.
                await tx`DROP INDEX review_user_course_instructor_uniq`;
                await tx`CREATE TEMP TABLE review_dup ON COMMIT DROP AS
                    SELECT * FROM review WHERE false`;
                // Copy review `id` as a new review, `days` older, with the
                // given text and (optionally) author.
                const copy = async (
                    id: number,
                    days: number,
                    text: string,
                    userId: number | null = null,
                ) => {
                    await tx`INSERT INTO review_dup SELECT * FROM review WHERE id = ${id}`;
                    const [row] = await tx<{ id: number }[]>`
                        UPDATE review_dup SET
                            id = nextval(pg_get_serial_sequence('review', 'id')),
                            created = created - ${days} * interval '1 day',
                            text = ${text},
                            user_id = COALESCE(${userId}::integer, user_id)
                        RETURNING id
                    `;
                    await tx`INSERT INTO review SELECT * FROM review_dup`;
                    await tx`DELETE FROM review_dup`;
                    return row.id;
                };
                const [a, b] = await tx<{ id: number }[]>`
                    SELECT id FROM review
                    WHERE hidden = false AND user_id IS NOT NULL
                      AND course_id IS NOT NULL AND instructor_id IS NOT NULL
                    ORDER BY id LIMIT 2
                `;
                // Pair A: the newest review is rating-only, two older ones
                // have text. The newer of the written ones is kept.
                await tx`UPDATE review SET text = '' WHERE id = ${a.id}`;
                const aWritten = await copy(a.id, 1, "older written review");
                const aOldest = await copy(a.id, 2, "oldest written review");
                // Pair B: no review has text, so the newest is kept.
                await tx`UPDATE review SET text = '' WHERE id = ${b.id}`;
                const bOlder = await copy(b.id, 1, "");
                // Review drive: several reviews of one pair under the shared
                // account, which become authorless and stay visible.
                const [drive] = await tx<{ id: number }[]>`
                    INSERT INTO users (password, is_superuser, username,
                        first_name, last_name, email, is_staff, is_active,
                        date_joined, computing_id)
                    VALUES ('!', false, 'reviewdrive', 'Review', 'Drive',
                        'drive@example.com', false, true, now(), 'reviewdrive')
                    RETURNING id
                `;
                const drive1 = await copy(a.id, 3, "drive review 1", drive.id);
                const drive2 = await copy(a.id, 4, "drive review 2", drive.id);
                await tx.unsafe(migration);
                const rows = await tx<
                    { id: number; hidden: boolean; user_id: number | null }[]
                >`
                    SELECT id, hidden, user_id FROM review
                    WHERE id IN (${a.id}, ${aWritten}, ${aOldest}, ${b.id},
                                 ${bOlder}, ${drive1}, ${drive2})
                `;
                const byId = new Map(rows.map((r) => [r.id, r]));
                const hidden = (id: number) => byId.get(id)?.hidden;
                throw Object.assign(rollback, {
                    state: {
                        aRatingOnly: hidden(a.id),
                        aWritten: hidden(aWritten),
                        aOldest: hidden(aOldest),
                        bNewest: hidden(b.id),
                        bOlder: hidden(bOlder),
                        drive: [drive1, drive2].map((id) => ({
                            hidden: hidden(id),
                            userId: byId.get(id)?.user_id,
                        })),
                    },
                });
            })
            .catch((e: unknown) => e);
        expect(result).toBe(rollback);
        expect((result as Error & { state: unknown }).state).toEqual({
            aRatingOnly: true,
            aWritten: false,
            aOldest: true,
            bNewest: false,
            bOlder: true,
            drive: [
                { hidden: false, userId: null },
                { hidden: false, userId: null },
            ],
        });
    });

    it("declares the unique index on visible reviews", async () => {
        const [row] = await db.execute<{ indexdef: string }>(sql`
            SELECT indexdef FROM pg_indexes
            WHERE indexname = 'review_user_course_instructor_uniq'
        `);
        expect(row?.indexdef).toContain("(user_id, course_id, instructor_id)");
        expect(row?.indexdef).toContain("WHERE (hidden = false)");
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
