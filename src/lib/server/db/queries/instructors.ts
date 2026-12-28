/**
 * Instructor queries — data access for instructor profile pages.
 */
import { db } from "../index";
import { sql } from "drizzle-orm";
import { formatSemesterLabel, paginate, type PaginatedResult } from "./helpers";

// =============================================================================
// getInstructorById
// =============================================================================

export interface InstructorCourseBreakdown {
    courseId: number;
    title: string;
    number: number;
    mnemonic: string;
    subdepartmentName: string;
    rating: number | null;
    difficulty: number | null;
    gpa: number | null;
    reviewCount: number;
    semesterLastTaught: string;
    href: string;
}

export interface InstructorDetail {
    id: number;
    firstName: string;
    lastName: string;
    fullName: string;
    email: string;
    averageRating: number | null;
    averageDifficulty: number | null;
    averageGpa: number | null;
    totalReviews: number;
    courses: PaginatedResult<InstructorCourseBreakdown>;
    isTeachingCurrentSemester: boolean;
}

const PAGE_SIZE = 20;

/**
 * Get an instructor by ID with overall averages and per-course breakdown.
 * Supports recency filtering (latest semester vs last 5 years) and pagination.
 * Returns null if not found or hidden.
 */
export async function getInstructorById(
    id: number,
    options: { latest?: boolean; page?: number } = {},
): Promise<InstructorDetail | null> {
    const latest = options.latest ?? true;
    const page = options.page ?? 1;
    const offset = (page - 1) * PAGE_SIZE;

    // Basic instructor info
    const instrRows = await db.execute<{
        id: number;
        first_name: string;
        last_name: string;
        full_name: string;
        email: string;
    }>(sql`
        SELECT id, first_name, last_name, full_name, email
        FROM instructor
        WHERE id = ${id} AND hidden = false
        LIMIT 1
    `);

    if (instrRows.length === 0) return null;
    const instr = instrRows[0];

    // Overall averages across all courses
    const [overallStats] = await db.execute<{
        avg_rating: string | null;
        avg_difficulty: string | null;
        total_reviews: string;
    }>(sql`
        SELECT
            AVG((r.instructor_rating + r.enjoyability + r.recommendability) / 3.0) AS avg_rating,
            AVG(r.difficulty) AS avg_difficulty,
            COUNT(*)::text AS total_reviews
        FROM review r
        WHERE r.instructor_id = ${id} AND r.hidden = false AND r.deleted_at IS NULL
    `);

    const [overallGpa] = await db.execute<{
        avg_gpa: string | null;
    }>(sql`
        SELECT AVG(cig.average) AS avg_gpa
        FROM course_instructor_grade cig
        WHERE cig.instructor_id = ${id}
    `);

    // Determine current semester for is_teaching check
    const [currentSem] = await db.execute<{
        number: number;
    }>(sql`
        SELECT number FROM semester ORDER BY number DESC LIMIT 1
    `);
    const currentSemNumber = currentSem?.number ?? 0;

    // Teaching status covers all sections, regardless of course-list filtering or page.
    const [teachingRow] = await db.execute<{ is_teaching: boolean }>(sql`
        SELECT EXISTS (
            SELECT 1
            FROM section_instructor si
            JOIN section s ON s.id = si.section_id
            JOIN semester sem ON sem.id = s.semester_id
            WHERE si.instructor_id = ${id}
              AND sem.number = ${currentSemNumber}
        ) AS is_teaching
    `);
    const isTeachingCurrentSemester = teachingRow.is_teaching;

    // Build semester filter for course listing
    const semesterFilter = latest
        ? sql`AND latest_sem.number = ${currentSemNumber}`
        : sql`AND latest_sem.year >= (SELECT year - 5 FROM semester WHERE number = ${currentSemNumber})`;

    // Count total courses matching filter (excluding sub-1000)
    const [countRow] = await db.execute<{ cnt: string }>(sql`
        WITH instructor_courses AS (
            SELECT DISTINCT c.id AS course_id
            FROM section_instructor si
            JOIN section s ON s.id = si.section_id
            JOIN course c ON c.id = s.course_id
            WHERE si.instructor_id = ${id}
              AND c.number >= 1000
        )
        SELECT COUNT(*)::text AS cnt
        FROM instructor_courses ic
        JOIN course c ON c.id = ic.course_id
        JOIN subdepartment sd ON sd.id = c.subdepartment_id
        JOIN LATERAL (
            SELECT sem.season, sem.year, sem.number
            FROM section s
            JOIN section_instructor si ON si.section_id = s.id
            JOIN semester sem ON sem.id = s.semester_id
            WHERE s.course_id = c.id AND si.instructor_id = ${id}
            ORDER BY sem.number DESC
            LIMIT 1
        ) latest_sem ON true
        WHERE 1=1 ${semesterFilter}
    `);
    const total = parseInt(countRow?.cnt ?? "0", 10);

    // Per-course breakdown with pagination and recency filter (excluding sub-1000)
    const courseRows = await db.execute<{
        course_id: number;
        title: string;
        number: number;
        mnemonic: string;
        subdepartment_name: string;
        avg_rating: string | null;
        avg_difficulty: string | null;
        avg_gpa: string | null;
        review_count: string;
        latest_semester_season: string;
        latest_semester_year: number;
    }>(sql`
        WITH instructor_courses AS (
            SELECT DISTINCT c.id AS course_id
            FROM section_instructor si
            JOIN section s ON s.id = si.section_id
            JOIN course c ON c.id = s.course_id
            WHERE si.instructor_id = ${id}
              AND c.number >= 1000
        )
        SELECT
            c.id AS course_id,
            c.title,
            c.number,
            sd.mnemonic,
            sd.name AS subdepartment_name,
            (
                SELECT AVG((r.instructor_rating + r.enjoyability + r.recommendability) / 3.0)
                FROM review r
                WHERE r.course_id = c.id AND r.instructor_id = ${id} AND r.hidden = false AND r.deleted_at IS NULL
            ) AS avg_rating,
            (
                SELECT AVG(r.difficulty)
                FROM review r
                WHERE r.course_id = c.id AND r.instructor_id = ${id} AND r.hidden = false AND r.deleted_at IS NULL
            ) AS avg_difficulty,
            (
                SELECT AVG(cig.average)
                FROM course_instructor_grade cig
                WHERE cig.course_id = c.id AND cig.instructor_id = ${id}
            ) AS avg_gpa,
            (
                SELECT COUNT(*)::text
                FROM review r
                WHERE r.course_id = c.id AND r.instructor_id = ${id} AND r.hidden = false AND r.deleted_at IS NULL
            ) AS review_count,
            latest_sem.season AS latest_semester_season,
            latest_sem.year AS latest_semester_year
        FROM instructor_courses ic
        JOIN course c ON c.id = ic.course_id
        JOIN subdepartment sd ON sd.id = c.subdepartment_id
        JOIN LATERAL (
            SELECT sem.season, sem.year, sem.number
            FROM section s
            JOIN section_instructor si ON si.section_id = s.id
            JOIN semester sem ON sem.id = s.semester_id
            WHERE s.course_id = c.id AND si.instructor_id = ${id}
            ORDER BY sem.number DESC
            LIMIT 1
        ) latest_sem ON true
        WHERE 1=1 ${semesterFilter}
        ORDER BY sd.name ASC, c.number ASC
        LIMIT ${PAGE_SIZE} OFFSET ${offset}
    `);

    const courses: InstructorCourseBreakdown[] = courseRows.map((r) => ({
        courseId: r.course_id,
        title: r.title,
        number: r.number,
        mnemonic: r.mnemonic,
        subdepartmentName: r.subdepartment_name,
        rating: r.avg_rating ? parseFloat(r.avg_rating) : null,
        difficulty: r.avg_difficulty ? parseFloat(r.avg_difficulty) : null,
        gpa: r.avg_gpa ? parseFloat(r.avg_gpa) : null,
        reviewCount: parseInt(r.review_count, 10),
        semesterLastTaught: formatSemesterLabel({
            season: r.latest_semester_season,
            year: r.latest_semester_year,
        }),
        href: `/${r.mnemonic}/${r.number}/${id}`,
    }));

    return {
        id: instr.id,
        firstName: instr.first_name,
        lastName: instr.last_name,
        fullName: instr.full_name,
        email: instr.email,
        averageRating: overallStats?.avg_rating
            ? parseFloat(overallStats.avg_rating)
            : null,
        averageDifficulty: overallStats?.avg_difficulty
            ? parseFloat(overallStats.avg_difficulty)
            : null,
        averageGpa: overallGpa?.avg_gpa ? parseFloat(overallGpa.avg_gpa) : null,
        totalReviews: parseInt(overallStats?.total_reviews ?? "0", 10),
        courses: paginate(courses, total, page, PAGE_SIZE),
        isTeachingCurrentSemester,
    };
}
