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
    hoursPerWeek: number;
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
 * Thrown by createReview when the user already has a visible review for the
 * course-instructor pair.
 */
export class DuplicateReviewError extends Error {
    constructor() {
        super("You have already reviewed this course-instructor pair");
        this.name = "DuplicateReviewError";
    }
}

/**
 * Insert a new review and return the created review with context for cache purge.
 *
 * Throws DuplicateReviewError if the user already has a visible review for
 * this course-instructor pair. The existence check and the insert are one
 * statement, and the partial unique index REVIEW_UNIQUE_INDEX (migration 0004)
 * rejects the second of two concurrent submissions, so a quick double submit
 * cannot store two reviews. Any other database error is rethrown as is.
 *
 * created/modified use the database clock: the index only covers rows created
 * after its cutoff, which is also database time.
 */
export async function createReview(
    input: CreateReviewInput,
): Promise<CreatedReview> {
    let rows;
    try {
        rows = await insertReview(input);
    } catch (err) {
        if (isUniqueViolationOf(err, REVIEW_UNIQUE_INDEX)) {
            throw new DuplicateReviewError();
        }
        throw err;
    }

    const [row] = rows;
    if (!row) throw new DuplicateReviewError();

    return {
        id: row.id,
        courseId: row.course_id,
        instructorId: row.instructor_id,
        subdeptMnemonic: row.subdept_mnemonic,
        deptId: row.dept_id,
    };
}

const REVIEW_UNIQUE_INDEX = "review_user_course_instructor_new_uniq";

/** True if err (or the error it wraps) is a unique violation of this index. */
function isUniqueViolationOf(err: unknown, index: string): boolean {
    for (let e = err; e instanceof Error; e = e.cause) {
        const pg = e as Error & { code?: string; constraint_name?: string };
        if (pg.code === "23505" && pg.constraint_name === index) return true;
    }
    return false;
}

function insertReview(input: CreateReviewInput) {
    return db.execute<{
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
                ${input.text}::text, ${input.instructorRating}::integer, ${input.difficulty}::integer,
                ${input.recommendability}::integer, ${input.enjoyability}::integer,
                ${input.hoursPerWeek}::integer, ${input.amountReading}::integer, ${input.amountWriting}::integer,
                ${input.amountGroup}::integer, ${input.amountHomework}::integer,
                ${input.courseId}::integer, ${input.instructorId}::integer, ${input.semesterId}::integer, ${input.userId}::integer,
                false, now(), now()
            WHERE NOT EXISTS (
                SELECT 1 FROM review
                WHERE user_id = ${input.userId}
                  AND course_id = ${input.courseId}
                  AND instructor_id = ${input.instructorId}
                  AND hidden = false
            )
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
              AND hidden = false
        ) AS exists
    `);
    return row?.exists ?? false;
}

// =============================================================================
// deleteReview
// =============================================================================

export interface DeletedReviewContext {
    courseId: number;
    instructorId: number;
    subdeptMnemonic: string;
    deptId: number;
}

/**
 * Delete a review by ID if owned by the given user.
 * Returns the cache-purge context on success, or null if not found/not owned.
 */
export async function deleteReview(
    reviewId: number,
    userId: number,
): Promise<DeletedReviewContext | null> {
    // Use a transaction: look up context, then delete
    const rows = await db.execute<{
        course_id: number;
        instructor_id: number;
        subdept_mnemonic: string;
        dept_id: number;
    }>(sql`
        WITH target AS (
            SELECT r.id, r.course_id, r.instructor_id, sd.mnemonic AS subdept_mnemonic, sd.department_id AS dept_id
            FROM review r
            JOIN course c ON c.id = r.course_id
            JOIN subdepartment sd ON sd.id = c.subdepartment_id
            WHERE r.id = ${reviewId} AND r.user_id = ${userId}
        ),
        deleted AS (
            DELETE FROM vote WHERE review_id IN (SELECT id FROM target)
        ),
        removed AS (
            DELETE FROM review WHERE id IN (SELECT id FROM target)
            RETURNING course_id, instructor_id
        )
        SELECT t.course_id, t.instructor_id, t.subdept_mnemonic, t.dept_id
        FROM target t
    `);

    if (rows.length === 0) return null;

    return {
        courseId: rows[0].course_id,
        instructorId: rows[0].instructor_id,
        subdeptMnemonic: rows[0].subdept_mnemonic,
        deptId: rows[0].dept_id,
    };
}

// =============================================================================
// upsertVote / clearVote
// =============================================================================

export interface VoteResult {
    sumVotes: number;
    userVote: number; // 1, -1, or 0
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
    await db.execute(sql`
        INSERT INTO vote (value, review_id, user_id)
        VALUES (${value}, ${reviewId}, ${userId})
        ON CONFLICT (user_id, review_id) DO UPDATE SET value = ${value}
    `);

    const rows = await db.execute<{
        sum_votes: string;
        course_id: number;
        instructor_id: number;
        subdept_mnemonic: string;
        dept_id: number;
        review_user_id: number;
    }>(sql`
        SELECT
            COALESCE(SUM(v.value), 0)::text AS sum_votes,
            r.course_id,
            r.instructor_id,
            sd.mnemonic AS subdept_mnemonic,
            sd.department_id AS dept_id,
            r.user_id AS review_user_id
        FROM review r
        JOIN course c ON c.id = r.course_id
        JOIN subdepartment sd ON sd.id = c.subdepartment_id
        LEFT JOIN vote v ON v.review_id = r.id
        WHERE r.id = ${reviewId}
        GROUP BY r.course_id, r.instructor_id, sd.mnemonic, sd.department_id, r.user_id
    `);

    if (rows.length === 0) return null;
    const r = rows[0];

    return {
        sumVotes: parseInt(r.sum_votes, 10),
        userVote: value,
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
        WHERE review_id = ${reviewId} AND user_id = ${userId}
    `);

    const rows = await db.execute<{
        sum_votes: string;
        course_id: number;
        instructor_id: number;
        subdept_mnemonic: string;
        dept_id: number;
        review_user_id: number;
    }>(sql`
        SELECT
            COALESCE(SUM(v.value), 0)::text AS sum_votes,
            r.course_id,
            r.instructor_id,
            sd.mnemonic AS subdept_mnemonic,
            sd.department_id AS dept_id,
            r.user_id AS review_user_id
        FROM review r
        JOIN course c ON c.id = r.course_id
        JOIN subdepartment sd ON sd.id = c.subdepartment_id
        LEFT JOIN vote v ON v.review_id = r.id
        WHERE r.id = ${reviewId}
        GROUP BY r.course_id, r.instructor_id, sd.mnemonic, sd.department_id, r.user_id
    `);

    if (rows.length === 0) return null;
    const r = rows[0];

    return {
        sumVotes: parseInt(r.sum_votes, 10),
        userVote: 0,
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
