/**
 * Review queries — data access for course-instructor review lists and My Reviews page.
 */
import { db } from "../index";
import { sql } from "drizzle-orm";
import { formatSemesterLabel, type ReviewSortMethod } from "./helpers";

// =============================================================================
// getReviewsForCourseInstructor
// =============================================================================

export interface ReviewListItem {
    id: number;
    text: string;
    instructorRating: number;
    difficulty: number;
    enjoyability: number;
    recommendability: number;
    hoursPerWeek: number;
    amountReading: number;
    amountWriting: number;
    amountGroup: number;
    amountHomework: number;
    created: string;
    grade: string | null;
    editedAt: string | null;
    semesterLabel: string;
    sumVotes: number;
    userId: number;
}

/**
 * Get reviews for a course-instructor pair.
 * Excludes hidden reviews and empty-text reviews (matching Django behavior).
 * Sorts by the given method.
 */
export async function getReviewsForCourseInstructor(
    courseId: number,
    instructorId: number,
    sort: ReviewSortMethod = "recent",
): Promise<ReviewListItem[]> {
    // We use separate queries per sort to keep everything parameterized.
    // The base SELECT is the same; only ORDER BY differs.
    const baseSelect = sql`
        SELECT
            r.id,
            r.text,
            r.instructor_rating,
            r.difficulty,
            r.enjoyability,
            r.recommendability,
            r.hours_per_week,
            r.amount_reading,
            r.amount_writing,
            r.amount_group,
            r.amount_homework,
            r.created, r.grade, r.edited_at AS "editedAt",
            sem.season AS semester_season,
            sem.year AS semester_year,
            COALESCE(SUM(v.value), 0)::text AS sum_votes,
            r.user_id
        FROM review r
        JOIN semester sem ON sem.id = r.semester_id
        LEFT JOIN vote v ON v.review_id = r.id
        WHERE r.course_id = ${courseId}
          AND r.instructor_id = ${instructorId}
          AND r.hidden = false
          AND r.text != ''
        GROUP BY r.id, sem.season, sem.year
    `;

    let query;
    switch (sort) {
        case "helpful":
            query = sql`${baseSelect} ORDER BY sum_votes DESC, r.created DESC`;
            break;
        case "highest":
            query = sql`${baseSelect} ORDER BY (r.instructor_rating + r.enjoyability + r.recommendability) DESC, r.created DESC`;
            break;
        case "lowest":
            query = sql`${baseSelect} ORDER BY (r.instructor_rating + r.enjoyability + r.recommendability) ASC, r.created DESC`;
            break;
        case "recent":
        default:
            query = sql`${baseSelect} ORDER BY r.created DESC`;
            break;
    }

    const rows = await db.execute<{
        id: number;
        text: string;
        instructor_rating: number;
        difficulty: number;
        enjoyability: number;
        recommendability: number;
        hours_per_week: number;
        amount_reading: number;
        amount_writing: number;
        amount_group: number;
        amount_homework: number;
        created: string;
        grade: string | null;
        editedAt: string | null;
        semester_season: string;
        semester_year: number;
        sum_votes: string;
        user_id: number;
    }>(query);

    return rows.map((r) => ({
        id: r.id,
        text: r.text,
        instructorRating: r.instructor_rating,
        difficulty: r.difficulty,
        enjoyability: r.enjoyability,
        recommendability: r.recommendability,
        hoursPerWeek: r.hours_per_week,
        amountReading: r.amount_reading,
        amountWriting: r.amount_writing,
        amountGroup: r.amount_group,
        amountHomework: r.amount_homework,
        created: r.created,
        grade: r.grade,
        editedAt: r.editedAt,
        semesterLabel: formatSemesterLabel({
            season: r.semester_season,
            year: r.semester_year,
        }),
        sumVotes: parseInt(r.sum_votes, 10),
        userId: r.user_id,
    }));
}

// =============================================================================
// getCourseInstructorReviewStats
// =============================================================================

/**
 * Count and average all non-hidden reviews for a course-instructor pair.
 * Ratings without written text still contribute to these overall statistics.
 */
export async function getCourseInstructorReviewStats(
    courseId: number,
    instructorId: number,
): Promise<{
    reviewCount: number;
    ratingAverages: {
        instructor: number | null;
        enjoyability: number | null;
        difficulty: number | null;
        recommendability: number | null;
        amountReading: number | null;
        amountWriting: number | null;
        amountGroup: number | null;
        amountHomework: number | null;
        totalHours: number | null;
    };
}> {
    const [row] = await db.execute<{
        review_count: string;
        avg_instructor: string | null;
        avg_enjoyability: string | null;
        avg_difficulty: string | null;
        avg_recommendability: string | null;
        avg_reading: string | null;
        avg_writing: string | null;
        avg_group: string | null;
        avg_homework: string | null;
        avg_hours: string | null;
    }>(sql`
        SELECT
            COUNT(*)::text AS review_count,
            AVG(instructor_rating) AS avg_instructor,
            AVG(enjoyability) AS avg_enjoyability,
            AVG(difficulty) AS avg_difficulty,
            AVG(recommendability) AS avg_recommendability,
            AVG(amount_reading) AS avg_reading,
            AVG(amount_writing) AS avg_writing,
            AVG(amount_group) AS avg_group,
            AVG(amount_homework) AS avg_homework,
            AVG(hours_per_week) AS avg_hours
        FROM review
        WHERE course_id = ${courseId}
          AND instructor_id = ${instructorId}
          AND hidden = false
    `);

    const average = (value: string | null | undefined) =>
        value === null || value === undefined ? null : parseFloat(value);

    return {
        reviewCount: parseInt(row?.review_count ?? "0", 10),
        ratingAverages: {
            instructor: average(row?.avg_instructor),
            enjoyability: average(row?.avg_enjoyability),
            difficulty: average(row?.avg_difficulty),
            recommendability: average(row?.avg_recommendability),
            amountReading: average(row?.avg_reading),
            amountWriting: average(row?.avg_writing),
            amountGroup: average(row?.avg_group),
            amountHomework: average(row?.avg_homework),
            totalHours: average(row?.avg_hours),
        },
    };
}

// =============================================================================
// getPaginatedReviewsForCourseInstructor
// =============================================================================

/**
 * Get paginated reviews for a course-instructor pair.
 * Excludes hidden reviews and empty-text reviews.
 */
export async function getPaginatedReviewsForCourseInstructor(
    courseId: number,
    instructorId: number,
    sort: ReviewSortMethod = "recent",
    page: number = 1,
    pageSize: number = 10,
): Promise<{
    items: ReviewListItem[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}> {
    const offset = (page - 1) * pageSize;

    // Count total reviews
    const [countRow] = await db.execute<{ cnt: string }>(sql`
        SELECT COUNT(*)::text AS cnt
        FROM review
        WHERE course_id = ${courseId}
          AND instructor_id = ${instructorId}
          AND hidden = false
          AND text != ''
    `);
    const total = parseInt(countRow?.cnt ?? "0", 10);

    const baseSelect = sql`
        SELECT
            r.id,
            r.text,
            r.instructor_rating,
            r.difficulty,
            r.enjoyability,
            r.recommendability,
            r.hours_per_week,
            r.amount_reading,
            r.amount_writing,
            r.amount_group,
            r.amount_homework,
            r.created, r.grade, r.edited_at AS "editedAt",
            sem.season AS semester_season,
            sem.year AS semester_year,
            COALESCE(SUM(v.value), 0)::text AS sum_votes,
            r.user_id
        FROM review r
        JOIN semester sem ON sem.id = r.semester_id
        LEFT JOIN vote v ON v.review_id = r.id
        WHERE r.course_id = ${courseId}
          AND r.instructor_id = ${instructorId}
          AND r.hidden = false
          AND r.text != ''
        GROUP BY r.id, sem.season, sem.year
    `;

    let query;
    switch (sort) {
        case "helpful":
            query = sql`${baseSelect} ORDER BY sum_votes DESC, r.created DESC LIMIT ${pageSize} OFFSET ${offset}`;
            break;
        case "highest":
            query = sql`${baseSelect} ORDER BY (r.instructor_rating + r.enjoyability + r.recommendability) DESC, r.created DESC LIMIT ${pageSize} OFFSET ${offset}`;
            break;
        case "lowest":
            query = sql`${baseSelect} ORDER BY (r.instructor_rating + r.enjoyability + r.recommendability) ASC, r.created DESC LIMIT ${pageSize} OFFSET ${offset}`;
            break;
        case "recent":
        default:
            query = sql`${baseSelect} ORDER BY r.created DESC LIMIT ${pageSize} OFFSET ${offset}`;
            break;
    }

    const rows = await db.execute<{
        id: number;
        text: string;
        instructor_rating: number;
        difficulty: number;
        enjoyability: number;
        recommendability: number;
        hours_per_week: number;
        amount_reading: number;
        amount_writing: number;
        amount_group: number;
        amount_homework: number;
        created: string;
        grade: string | null;
        editedAt: string | null;
        semester_season: string;
        semester_year: number;
        sum_votes: string;
        user_id: number;
    }>(query);

    const items = rows.map((r) => ({
        id: r.id,
        text: r.text,
        instructorRating: r.instructor_rating,
        difficulty: r.difficulty,
        enjoyability: r.enjoyability,
        recommendability: r.recommendability,
        hoursPerWeek: r.hours_per_week,
        amountReading: r.amount_reading,
        amountWriting: r.amount_writing,
        amountGroup: r.amount_group,
        amountHomework: r.amount_homework,
        created: r.created,
        grade: r.grade,
        editedAt: r.editedAt,
        semesterLabel: formatSemesterLabel({
            season: r.semester_season,
            year: r.semester_year,
        }),
        sumVotes: parseInt(r.sum_votes, 10),
        userId: r.user_id,
    }));

    return {
        items,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
    };
}

// =============================================================================
// getReviewsByUser
// =============================================================================

export interface UserReviewItem {
    id: number;
    text: string;
    instructorRating: number;
    difficulty: number;
    enjoyability: number;
    recommendability: number;
    hoursPerWeek: number;
    amountReading: number;
    amountWriting: number;
    amountGroup: number;
    amountHomework: number;
    created: string;
    grade: string | null;
    editedAt: string | null;
    semesterLabel: string;
    sumVotes: number;
    course: {
        id: number;
        mnemonic: string;
        number: number;
        title: string;
        href: string;
    };
    instructor: {
        id: number;
        fullName: string;
    };
}

export interface UserReviewsResult {
    items: UserReviewItem[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    summaryStats: {
        totalReviews: number;
        totalUpvotes: number;
        averageRating: number | null;
    };
}

/**
 * Get a user's own reviews with subject link info and summary stats.
 * For the My Reviews page.
 */
export async function getReviewsByUser(
    userId: number,
    options: { page?: number; pageSize?: number } = {},
): Promise<UserReviewsResult> {
    const page = options.page ?? 1;
    const pageSize = options.pageSize ?? 20;
    const offset = (page - 1) * pageSize;

    // Summary stats
    const [stats] = await db.execute<{
        total_reviews: string;
        total_upvotes: string;
        avg_rating: string | null;
    }>(sql`
        SELECT
            COUNT(*)::text AS total_reviews,
            COALESCE(
                (SELECT SUM(v.value) FROM vote v JOIN review r2 ON r2.id = v.review_id WHERE r2.user_id = ${userId} AND v.value = 1),
                0
            )::text AS total_upvotes,
            AVG((r.instructor_rating + r.enjoyability + r.recommendability) / 3.0)::text AS avg_rating
        FROM review r
        WHERE r.user_id = ${userId} AND r.hidden = false
    `);

    const totalReviews = parseInt(stats?.total_reviews ?? "0", 10);

    // Reviews with joins
    const rows = await db.execute<{
        id: number;
        text: string;
        instructor_rating: number;
        difficulty: number;
        enjoyability: number;
        recommendability: number;
        hours_per_week: number;
        amount_reading: number;
        amount_writing: number;
        amount_group: number;
        amount_homework: number;
        created: string;
        grade: string | null;
        editedAt: string | null;
        semester_season: string;
        semester_year: number;
        sum_votes: string;
        course_id: number;
        course_mnemonic: string;
        course_number: number;
        course_title: string;
        instructor_id: number;
        instructor_full_name: string;
    }>(sql`
        SELECT
            r.id,
            r.text,
            r.instructor_rating,
            r.difficulty,
            r.enjoyability,
            r.recommendability,
            r.hours_per_week,
            r.amount_reading,
            r.amount_writing,
            r.amount_group,
            r.amount_homework,
            r.created, r.grade, r.edited_at AS "editedAt",
            sem.season AS semester_season,
            sem.year AS semester_year,
            COALESCE(SUM(v.value), 0)::text AS sum_votes,
            c.id AS course_id,
            sd.mnemonic AS course_mnemonic,
            c.number AS course_number,
            c.title AS course_title,
            i.id AS instructor_id,
            i.full_name AS instructor_full_name
        FROM review r
        JOIN semester sem ON sem.id = r.semester_id
        JOIN course c ON c.id = r.course_id
        JOIN subdepartment sd ON sd.id = c.subdepartment_id
        JOIN instructor i ON i.id = r.instructor_id
        LEFT JOIN vote v ON v.review_id = r.id
        WHERE r.user_id = ${userId} AND r.hidden = false
        GROUP BY r.id, sem.season, sem.year, c.id, sd.mnemonic, c.number, c.title, i.id, i.full_name
        ORDER BY r.created DESC
        LIMIT ${pageSize} OFFSET ${offset}
    `);

    const items: UserReviewItem[] = rows.map((r) => ({
        id: r.id,
        text: r.text,
        instructorRating: r.instructor_rating,
        difficulty: r.difficulty,
        enjoyability: r.enjoyability,
        recommendability: r.recommendability,
        hoursPerWeek: r.hours_per_week,
        amountReading: r.amount_reading,
        amountWriting: r.amount_writing,
        amountGroup: r.amount_group,
        amountHomework: r.amount_homework,
        created: r.created,
        grade: r.grade,
        editedAt: r.editedAt,
        semesterLabel: formatSemesterLabel({
            season: r.semester_season,
            year: r.semester_year,
        }),
        sumVotes: parseInt(r.sum_votes, 10),
        course: {
            id: r.course_id,
            mnemonic: r.course_mnemonic,
            number: r.course_number,
            title: r.course_title,
            href: `/${r.course_mnemonic}/${r.course_number}`,
        },
        instructor: {
            id: r.instructor_id,
            fullName: r.instructor_full_name,
        },
    }));

    return {
        items,
        total: totalReviews,
        page,
        pageSize,
        totalPages: Math.ceil(totalReviews / pageSize),
        summaryStats: {
            totalReviews,
            totalUpvotes: parseInt(stats?.total_upvotes ?? "0", 10),
            averageRating: stats?.avg_rating
                ? parseFloat(stats.avg_rating)
                : null,
        },
    };
}
