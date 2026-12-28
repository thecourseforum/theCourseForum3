/**
 * Me/personalization queries — data access for the donut-hole pattern.
 * Powers the GET /me endpoint that hydrates client-side personalization.
 */
import { db } from "../index";
import { sql } from "drizzle-orm";

// =============================================================================
// getMePersonalization
// =============================================================================

export interface MePersonalizationData {
    user: {
        id: number;
        firstName: string;
        lastName: string;
        email: string;
        graduationYear: number | null;
    };
    /** Map of reviewId -> vote direction (-1 or 1) */
    votes: Record<string, -1 | 1>;
    /** Array of review IDs owned by this user (visible on the current page) */
    ownedReviewIds: string[];
}

/**
 * Get personalization data for a logged-in user.
 *
 * @param userId - The authenticated user's ID
 * @param reviewIds - Optional array of review IDs visible on the page
 *   (if provided, filters votes and ownership checks to just these reviews
 *   for efficiency; if omitted, returns ALL of the user's votes).
 */
export async function getMePersonalization(
    userId: number,
    reviewIds?: number[],
): Promise<MePersonalizationData | null> {
    // User info
    const [user] = await db.execute<{
        id: number;
        first_name: string;
        last_name: string;
        email: string;
        graduation_year: number | null;
    }>(sql`
        SELECT id, first_name, last_name, email, graduation_year
        FROM users
        WHERE id = ${userId} AND is_active = true AND deleted_at IS NULL
        LIMIT 1
    `);

    if (!user) return null;

    // Votes
    let voteRows: Array<{ review_id: number; value: number }>;
    if (reviewIds && reviewIds.length > 0) {
        const idList = sql.join(
            reviewIds.map((id) => sql`${id}`),
            sql`, `,
        );
        voteRows = await db.execute<{ review_id: number; value: number }>(sql`
            SELECT review_id, value
            FROM vote
            WHERE user_id = ${userId}
              AND review_id IN (${idList})
        `);
    } else {
        voteRows = await db.execute<{ review_id: number; value: number }>(sql`
            SELECT review_id, value
            FROM vote
            WHERE user_id = ${userId}
        `);
    }

    const votes: Record<string, -1 | 1> = {};
    for (const v of voteRows) {
        if (v.value === 1 || v.value === -1) {
            votes[String(v.review_id)] = v.value as -1 | 1;
        }
    }

    // Owned review IDs
    let ownedReviewIds: string[];
    if (reviewIds && reviewIds.length > 0) {
        const idList = sql.join(
            reviewIds.map((id) => sql`${id}`),
            sql`, `,
        );
        const ownedRows = await db.execute<{ id: number }>(sql`
            SELECT id FROM review
            WHERE user_id = ${userId}
              AND id IN (${idList})
        `);
        ownedReviewIds = ownedRows.map((r) => String(r.id));
    } else {
        const ownedRows = await db.execute<{ id: number }>(sql`
            SELECT id FROM review
            WHERE user_id = ${userId}
        `);
        ownedReviewIds = ownedRows.map((r) => String(r.id));
    }

    return {
        user: {
            id: user.id,
            firstName: user.first_name,
            lastName: user.last_name,
            email: user.email,
            graduationYear: user.graduation_year,
        },
        votes,
        ownedReviewIds,
    };
}
