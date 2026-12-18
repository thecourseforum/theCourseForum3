/**
 * Integration tests for personalization queries (getMePersonalization).
 *
 * Seed data (users):
 *   userIdx=0 -> Alice (abc1de), ID=1
 *   userIdx=1 -> Bob (fgh2ij), ID=2
 *   userIdx=2 -> Carol (klm3no), ID=3
 *
 * Vote generation: for i in 0..59:
 *   reviewId = (i % 131) + 1
 *   userIdx  = (i + 2) % 5
 *   value    = i % 3 === 0 ? -1 : 1
 *
 * Carol (userIdx=2) votes when (i+2)%5=2, i.e., i%5=0:
 *   i=0:  reviewId=1, value=-1
 *   i=5:  reviewId=6, value=1   (5%3=2 -> 1)
 *   i=10: reviewId=11, value=1  (10%3=1 -> 1)
 *   i=15: reviewId=16, value=-1 (15%3=0 -> -1)
 *   i=20: reviewId=21, value=1  (20%3=2 -> 1)
 *   i=25: reviewId=26, value=1  (25%3=1 -> 1)
 *   i=30: reviewId=31, value=-1 (30%3=0 -> -1)
 *   i=35: reviewId=36, value=1  (35%3=2 -> 1)
 *   i=40: reviewId=41, value=1  (40%3=2 -> 1)
 *   i=45: reviewId=46, value=-1 (45%3=0 -> -1)
 *   i=50: reviewId=51, value=1  (50%3=2 -> 1)
 *   i=55: reviewId=56, value=1  (55%3=1 -> 1)
 */
import { describe, it, expect, afterAll } from "vitest";
import { getMePersonalization } from "./me";
import { client, db } from "../test-client";
import { sql } from "drizzle-orm";

afterAll(async () => {
    await client.end();
});

describe("getMePersonalization", () => {
    it("returns Carol's personalization data with votes and owned reviews", async () => {
        // Carol is userIdx=2, third inserted user
        const [carol] = await db.execute<{ id: number }>(sql`
            SELECT id FROM users WHERE username = 'klm3no' LIMIT 1
        `);
        expect(carol).toBeDefined();

        const data = await getMePersonalization(carol.id);
        expect(data).not.toBeNull();

        // User info
        expect(data!.user.firstName).toBe("Carol");
        expect(data!.user.lastName).toBe("Davis");
        expect(data!.user.email).toBe("klm3no@virginia.edu");
        expect(data!.user.graduationYear).toBe(2026);

        // Votes - Carol has 12 votes total (computed from seed)
        const voteCount = Object.keys(data!.votes).length;
        expect(voteCount).toBe(12);

        // Check specific votes
        // Carol's first vote: reviewId=1, value=-1
        // Note: review IDs are 1-based serial, so they match
        expect(data!.votes["1"]).toBe(-1);
        expect(data!.votes["6"]).toBe(1);
        expect(data!.votes["16"]).toBe(-1);

        // Owned reviews - Carol (userIdx=2) has 23 reviews
        expect(data!.ownedReviewIds.length).toBe(23);
    });

    it("filters votes and owned reviews when reviewIds are provided", async () => {
        // getMePersonalization filters via `review_id IN (...)` with bound params.
        const [carol] = await db.execute<{ id: number }>(sql`
            SELECT id FROM users WHERE username = 'klm3no' LIMIT 1
        `);

        const reviewIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
        const data = await getMePersonalization(carol.id, reviewIds);
        expect(data).not.toBeNull();

        for (const key of Object.keys(data!.votes)) {
            expect(reviewIds).toContain(parseInt(key, 10));
        }
        expect(data!.votes["1"]).toBe(-1);
        expect(data!.votes["6"]).toBe(1);
    });

    it("returns Alice's data correctly", async () => {
        const [alice] = await db.execute<{ id: number }>(sql`
            SELECT id FROM users WHERE username = 'abc1de' LIMIT 1
        `);

        const data = await getMePersonalization(alice.id);
        expect(data).not.toBeNull();

        expect(data!.user.firstName).toBe("Alice");
        expect(data!.user.lastName).toBe("Baker");
        expect(data!.user.email).toBe("abc1de@virginia.edu");
        expect(data!.user.graduationYear).toBe(2025);

        // Alice (userIdx=0) has 23 owned reviews
        expect(data!.ownedReviewIds.length).toBe(23);

        // Alice has 12 votes (userIdx=0 -> (i+2)%5=0 -> i%5=3)
        expect(Object.keys(data!.votes).length).toBe(12);
    });

    it("returns null for an inactive or non-existent user", async () => {
        const data = await getMePersonalization(99999);
        expect(data).toBeNull();
    });

    it("returns Dan (superuser) with null graduation year", async () => {
        const [dan] = await db.execute<{ id: number }>(sql`
            SELECT id FROM users WHERE username = 'pqr4st' LIMIT 1
        `);

        const data = await getMePersonalization(dan.id);
        expect(data).not.toBeNull();

        expect(data!.user.firstName).toBe("Dan");
        expect(data!.user.lastName).toBe("Evans");
        expect(data!.user.graduationYear).toBeNull();
    });
});
