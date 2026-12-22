/**
 * Write mutations for reviews and votes.
 * These are used by API endpoints that require authentication.
 */
import type { EditableReview } from "$lib/review";
import { db } from "../index";
import { sql } from "drizzle-orm";

// =============================================================================
// createReview
// =============================================================================

export interface CreateReviewInput {
    grade?: string | null;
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
 * Insert a new review and return the created review with context for cache purge.
 */
export async function createReview(
    input: CreateReviewInput,
): Promise<CreatedReview> {
    const now = new Date().toISOString();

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
                hidden, created, modified, grade
            ) VALUES (
                ${input.text}, ${input.instructorRating}, ${input.difficulty},
                ${input.recommendability}, ${input.enjoyability},
                ${input.hoursPerWeek}, ${input.amountReading}, ${input.amountWriting},
                ${input.amountGroup}, ${input.amountHomework},
                ${input.courseId}, ${input.instructorId}, ${input.semesterId}, ${input.userId},
                false, ${now}, ${now}, ${input.grade ?? null}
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
              AND hidden = false
        ) AS exists
    `);
    return row?.exists ?? false;
}

// =============================================================================
// deleteReview
// =============================================================================

export type ReviewWriteContext = {
    courseId: number;
    instructorId: number;
    subdeptMnemonic: string;
    deptId: number;
};

/**
 * Delete a review by ID if owned by the given user.
 * Returns the cache-purge context on success, or null if not found/not owned.
 */
export async function deleteReview(
    reviewId: number,
    userId: number,
): Promise<ReviewWriteContext | null> {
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

export async function getReviewForEdit(id: number, userId: number) {
    const [review] = await db.execute<
        EditableReview & {
            courseId: number;
            instructorId: number;
            semesterId: number;
            mnemonic: string;
            number: string;
            title: string;
            name: string;
        }
    >(sql`
        SELECT r.text, r.grade, r.instructor_rating AS "instructorRating",
            r.difficulty, r.recommendability, r.enjoyability,
            r.amount_reading AS "amountReading", r.amount_writing AS "amountWriting",
            r.amount_group AS "amountGroup", r.amount_homework AS "amountHomework",
            c.id AS "courseId", i.id AS "instructorId", r.semester_id AS "semesterId",
            sd.mnemonic, c.number::text, c.title, i.full_name AS name
        FROM review r
        JOIN course c ON c.id = r.course_id
        JOIN subdepartment sd ON sd.id = c.subdepartment_id
        JOIN instructor i ON i.id = r.instructor_id
        WHERE r.id = ${id} AND r.user_id = ${userId} AND NOT r.hidden
    `);
    if (!review) return null;

    // Include the saved pairing even when historical sections are missing.
    const semesters = await db.execute<{
        id: string;
        label: string;
        instructors: { id: string; name: string }[];
    }>(sql`
        WITH offerings AS (
            SELECT s.semester_id, si.instructor_id
            FROM section s JOIN section_instructor si ON si.section_id = s.id
            JOIN instructor i ON i.id = si.instructor_id
            WHERE s.course_id = ${review.courseId} AND NOT i.hidden
            UNION
            SELECT ${review.semesterId}::integer, ${review.instructorId}::integer
        )
        SELECT sem.id::text AS id, initcap(sem.season) || ' ' || sem.year AS label,
            json_agg(json_build_object('id', i.id::text, 'name', i.full_name)
                ORDER BY i.full_name, i.id) AS instructors
        FROM offerings o JOIN semester sem ON sem.id = o.semester_id
        JOIN instructor i ON i.id = o.instructor_id
        GROUP BY sem.id ORDER BY sem.number DESC
    `);
    return { review, semesters: Array.from(semesters) };
}

export async function updateReview(
    id: number,
    userId: number,
    input: EditableReview & { semesterId: number; instructorId: number },
) {
    const hours =
        input.amountReading +
        input.amountWriting +
        input.amountGroup +
        input.amountHomework;
    return db.transaction(async (tx) => {
        // Serialize simultaneous edits by this author before checking the destination.
        const [current] = await tx.execute<{
            course_id: number;
            instructor_id: number;
        }>(sql`
            SELECT r.course_id, r.instructor_id FROM review r JOIN users u ON u.id = r.user_id
            WHERE r.id = ${id} AND r.user_id = ${userId} AND NOT r.hidden
              AND r.course_id IS NOT NULL AND r.instructor_id IS NOT NULL
            FOR UPDATE OF u, r
        `);
        if (!current) return null;
        if (current.instructor_id !== input.instructorId) {
            const [duplicate] = await tx.execute(sql`
                SELECT 1 FROM review WHERE user_id = ${userId} AND course_id = ${current.course_id}
                  AND instructor_id = ${input.instructorId} AND NOT hidden LIMIT 1
            `);
            if (duplicate) return "duplicate" as const;
        }
        const [context] = await tx.execute<ReviewWriteContext>(sql`
            UPDATE review r SET
                text = ${input.text}, grade = ${input.grade},
                instructor_rating = ${input.instructorRating},
                difficulty = ${input.difficulty},
                recommendability = ${input.recommendability},
                enjoyability = ${input.enjoyability},
                amount_reading = ${input.amountReading},
                amount_writing = ${input.amountWriting},
                amount_group = ${input.amountGroup},
                amount_homework = ${input.amountHomework},
                hours_per_week = ${hours}, semester_id = ${input.semesterId},
                instructor_id = ${input.instructorId}, modified = now(), edited_at = now()
            FROM course c JOIN subdepartment sd ON sd.id = c.subdepartment_id
            WHERE r.id = ${id} AND r.user_id = ${userId} AND NOT r.hidden
              AND r.course_id = c.id AND r.instructor_id IS NOT NULL
              AND ((r.semester_id = ${input.semesterId} AND r.instructor_id = ${input.instructorId}) OR EXISTS (
                  SELECT 1 FROM section s
                  JOIN section_instructor si ON si.section_id = s.id
                  JOIN instructor i ON i.id = si.instructor_id AND NOT i.hidden
                  WHERE s.course_id = r.course_id AND si.instructor_id = ${input.instructorId}
                    AND s.semester_id = ${input.semesterId}
              ))
            RETURNING r.course_id AS "courseId", r.instructor_id AS "instructorId",
                sd.mnemonic AS "subdeptMnemonic", sd.department_id AS "deptId"
        `);
        return context
            ? { ...context, previousInstructorId: current.instructor_id }
            : null;
    });
}
