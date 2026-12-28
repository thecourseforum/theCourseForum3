/**
 * Write mutations for reviews and votes.
 * These are used by API endpoints that require authentication.
 */
import { db } from "../index";
import { sql } from "drizzle-orm";

// =============================================================================
// createReview
// =============================================================================

export interface CreateReviewInput {
    text: string;
    instructorRating: number;
    difficulty: number;
    recommendability: number;
    enjoyability: number;
    amountReading: number;
    amountWriting: number;
    amountGroup: number;
    amountHomework: number;
    courseId: number;
    instructorId: number;
    semesterId: number;
    userId: number;
}

export interface CreatedReview {
    id: number;
    courseId: number;
    instructorId: number;
    subdeptMnemonic: string;
    deptId: number;
}

/**
 * Insert a new review and return the created review with context for cache purge.
 */
export async function createReview(
    input: CreateReviewInput,
): Promise<CreatedReview | null> {
    const now = new Date().toISOString();
    const hoursPerWeek =
        input.amountReading +
        input.amountWriting +
        input.amountGroup +
        input.amountHomework;

    const [row] = await db.execute<{
        id: number;
        course_id: number;
        instructor_id: number;
        subdept_mnemonic: string;
        dept_id: number;
    }>(sql`
        WITH inserted AS (
            INSERT INTO review (
                text, instructor_rating, difficulty, recommendability, enjoyability,
                hours_per_week, amount_reading, amount_writing, amount_group, amount_homework,
                course_id, instructor_id, semester_id, user_id,
                hidden, created, modified
            )
            SELECT
                ${input.text}, ${input.instructorRating}, ${input.difficulty},
                ${input.recommendability}, ${input.enjoyability},
                ${hoursPerWeek}, ${input.amountReading}, ${input.amountWriting},
                ${input.amountGroup}, ${input.amountHomework},
                ${input.courseId}, ${input.instructorId}, ${input.semesterId}, ${input.userId},
                false, ${now}, ${now}
            FROM users
            WHERE id = ${input.userId} AND deleted_at IS NULL
            FOR KEY SHARE
            RETURNING id, course_id, instructor_id
        )
        SELECT
            inserted.id,
            inserted.course_id,
            inserted.instructor_id,
            sd.mnemonic AS subdept_mnemonic,
            sd.department_id AS dept_id
        FROM inserted
        JOIN course c ON c.id = inserted.course_id
        JOIN subdepartment sd ON sd.id = c.subdepartment_id
    `);

    if (!row) return null;

    return {
        id: row.id,
        courseId: row.course_id,
        instructorId: row.instructor_id,
        subdeptMnemonic: row.subdept_mnemonic,
        deptId: row.dept_id,
    };
}

// =============================================================================
// checkDuplicateReview
// =============================================================================

/**
 * Returns true if user already has a review for the given course + instructor.
 */
export async function checkDuplicateReview(
    userId: number,
    courseId: number,
    instructorId: number,
): Promise<boolean> {
    const [row] = await db.execute<{ exists: boolean }>(sql`
        SELECT EXISTS(
            SELECT 1 FROM review
            WHERE user_id = ${userId}
              AND course_id = ${courseId}
              AND instructor_id = ${instructorId}
              AND hidden = false AND deleted_at IS NULL
        ) AS exists
    `);
    return row?.exists ?? false;
}

// =============================================================================
// upsertVote / clearVote
// =============================================================================

export interface VoteResult {
    sumVotes: number;
    userVote: number; // 1, -1, or 0
    savedAt: number;
    courseId: number;
    instructorId: number;
    subdeptMnemonic: string;
    deptId: number;
    reviewUserId: number;
}

/**
 * Upsert a vote (up = +1, down = -1) on a review for the given user.
 * Returns the new aggregate sum and user's current vote value.
 */
export async function upsertVote(
    reviewId: number,
    userId: number,
    value: 1 | -1,
): Promise<VoteResult | null> {
    // Mutate first, in its own statement. A data-modifying CTE is NOT visible to
    // a SELECT that aggregates the same table in the same query (Postgres uses the
    // pre-mutation snapshot), so the upsert and the sum read must be separate.
    const saved = await db.execute(sql`
        INSERT INTO vote (value, review_id, user_id)
        SELECT ${value}, r.id, u.id
        FROM review r, users u
        WHERE r.id = ${reviewId} AND r.deleted_at IS NULL
          AND u.id = ${userId} AND u.deleted_at IS NULL
        FOR KEY SHARE
        ON CONFLICT (user_id, review_id) DO UPDATE SET value = ${value}
        RETURNING id
    `);
    if (saved.length === 0) return null;

    const rows = await db.execute<{
        sum_votes: string;
        saved_at: number;
        course_id: number;
        instructor_id: number;
        subdept_mnemonic: string;
        dept_id: number;
        review_user_id: number;
    }>(sql`
        SELECT
            COALESCE(SUM(v.value), 0)::text AS sum_votes,
            (EXTRACT(EPOCH FROM statement_timestamp()) * 1000)::float8 AS saved_at,
            r.course_id,
            r.instructor_id,
            sd.mnemonic AS subdept_mnemonic,
            sd.department_id AS dept_id,
            r.user_id AS review_user_id
        FROM review r
        JOIN course c ON c.id = r.course_id
        JOIN subdepartment sd ON sd.id = c.subdepartment_id
        LEFT JOIN vote v ON v.review_id = r.id AND v.deleted_at IS NULL
        WHERE r.id = ${reviewId} AND r.deleted_at IS NULL
        GROUP BY r.course_id, r.instructor_id, sd.mnemonic, sd.department_id, r.user_id
    `);

    if (rows.length === 0) return null;
    const r = rows[0];

    return {
        sumVotes: parseInt(r.sum_votes, 10),
        userVote: value,
        savedAt: r.saved_at,
        courseId: r.course_id,
        instructorId: r.instructor_id,
        subdeptMnemonic: r.subdept_mnemonic,
        deptId: r.dept_id,
        reviewUserId: r.review_user_id,
    };
}

/**
 * Clear (delete) a user's vote on a review.
 * Returns the new aggregate sum.
 */
export async function clearVote(
    reviewId: number,
    userId: number,
): Promise<VoteResult | null> {
    // Delete first (separate statement — see upsertVote for why the aggregate
    // read must not share a query with the data-modifying statement).
    await db.execute(sql`
        DELETE FROM vote
        WHERE review_id = ${reviewId} AND user_id = ${userId} AND deleted_at IS NULL
          AND review_id IN (SELECT id FROM review WHERE deleted_at IS NULL)
    `);

    const rows = await db.execute<{
        sum_votes: string;
        saved_at: number;
        course_id: number;
        instructor_id: number;
        subdept_mnemonic: string;
        dept_id: number;
        review_user_id: number;
    }>(sql`
        SELECT
            COALESCE(SUM(v.value), 0)::text AS sum_votes,
            (EXTRACT(EPOCH FROM statement_timestamp()) * 1000)::float8 AS saved_at,
            r.course_id,
            r.instructor_id,
            sd.mnemonic AS subdept_mnemonic,
            sd.department_id AS dept_id,
            r.user_id AS review_user_id
        FROM review r
        JOIN course c ON c.id = r.course_id
        JOIN subdepartment sd ON sd.id = c.subdepartment_id
        LEFT JOIN vote v ON v.review_id = r.id AND v.deleted_at IS NULL
        WHERE r.id = ${reviewId} AND r.deleted_at IS NULL
        GROUP BY r.course_id, r.instructor_id, sd.mnemonic, sd.department_id, r.user_id
    `);

    if (rows.length === 0) return null;
    const r = rows[0];

    return {
        sumVotes: parseInt(r.sum_votes, 10),
        userVote: 0,
        savedAt: r.saved_at,
        courseId: r.course_id,
        instructorId: r.instructor_id,
        subdeptMnemonic: r.subdept_mnemonic,
        deptId: r.dept_id,
        reviewUserId: r.review_user_id,
    };
}

// =============================================================================
// checkZeroHours
// =============================================================================

/**
 * Returns true if zero credit hours for a given course (all sections have 0 unitsMin and 0 unitsMax).
 */
export async function checkZeroHours(courseId: number): Promise<boolean> {
    const [row] = await db.execute<{ zero: boolean }>(sql`
        SELECT NOT EXISTS(
            SELECT 1 FROM section
            WHERE course_id = ${courseId}
              AND (units_min > 0 OR units_max > 0)
        ) AS zero
    `);
    return row?.zero ?? false;
}

// =============================================================================
// getSemestersForCourse
// =============================================================================

export interface SemesterOption {
    id: number;
    season: string;
    year: number;
    label: string;
}

/**
 * Get semesters in which a course has sections (for the review form cascade).
 * Ordered most-recent first.
 */
export async function getSemestersForCourse(
    courseId: number,
): Promise<SemesterOption[]> {
    const rows = await db.execute<{
        id: number;
        season: string;
        year: number;
    }>(sql`
        SELECT DISTINCT sem.id, sem.season, sem.year, sem.number
        FROM semester sem
        JOIN section s ON s.semester_id = sem.id
        WHERE s.course_id = ${courseId}
        ORDER BY sem.number DESC
    `);

    return rows.map((r) => ({
        id: r.id,
        season: r.season,
        year: r.year,
        label: `${r.season.charAt(0).toUpperCase() + r.season.slice(1).toLowerCase()} ${r.year}`,
    }));
}

// =============================================================================
// getInstructorsForCourseSemester
// =============================================================================

export interface InstructorOption {
    id: number;
    fullName: string;
}

/**
 * Get instructors who taught a course in a given semester (for the review form cascade).
 */
export async function getInstructorsForCourseSemester(
    courseId: number,
    semesterId: number,
): Promise<InstructorOption[]> {
    const rows = await db.execute<{
        id: number;
        full_name: string;
    }>(sql`
        SELECT DISTINCT i.id, i.full_name
        FROM instructor i
        JOIN section_instructor si ON si.instructor_id = i.id
        JOIN section s ON s.id = si.section_id
        WHERE s.course_id = ${courseId}
          AND s.semester_id = ${semesterId}
          AND i.hidden = false
        ORDER BY i.full_name ASC
    `);

    return rows.map((r) => ({
        id: r.id,
        fullName: r.full_name,
    }));
}
