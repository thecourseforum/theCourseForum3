/**
 * Course queries — data access for course pages, subject browse, and course-instructor cards.
 */
import { db } from "../index";
import {
    courses,
    subdepartments,
    departments,
    schools,
    semesters,
    reviews,
    courseGrades,
    courseDisciplines,
    disciplines,
    reviewLlmSummaries,
} from "../schema";
import { eq, and, isNull, sql, count } from "drizzle-orm";
import { formatSemesterLabel, paginate, type PaginatedResult } from "./helpers";

// =============================================================================
// getCourseByMnemonicNumber
// =============================================================================

export interface CourseDetail {
    id: number;
    title: string;
    description: string;
    number: number;
    mnemonic: string;
    combinedMnemonicNumber: string;
    subdepartment: { id: number; name: string; mnemonic: string };
    department: { id: number; name: string };
    school: { id: number; name: string };
    semesterLastTaught: {
        id: number;
        season: string;
        year: number;
        label: string;
    };
    averageRating: number | null;
    averageDifficulty: number | null;
    averageGpa: number | null;
    ratingCount: number;
}

/**
 * Get a single course by mnemonic + number, with computed averages.
 * Returns null if not found.
 */
export async function getCourseByMnemonicNumber(
    mnemonic: string,
    number: number,
): Promise<CourseDetail | null> {
    const upperMnemonic = mnemonic.toUpperCase();

    // Main course info with joins
    const courseRows = await db
        .select({
            id: courses.id,
            title: courses.title,
            description: courses.description,
            number: courses.number,
            combinedMnemonicNumber: courses.combinedMnemonicNumber,
            subdepartmentId: subdepartments.id,
            subdepartmentName: subdepartments.name,
            subdepartmentMnemonic: subdepartments.mnemonic,
            departmentId: departments.id,
            departmentName: departments.name,
            schoolId: schools.id,
            schoolName: schools.name,
            semesterId: semesters.id,
            semesterSeason: semesters.season,
            semesterYear: semesters.year,
        })
        .from(courses)
        .innerJoin(
            subdepartments,
            eq(courses.subdepartmentId, subdepartments.id),
        )
        .innerJoin(departments, eq(subdepartments.departmentId, departments.id))
        .innerJoin(schools, eq(departments.schoolId, schools.id))
        .innerJoin(semesters, eq(courses.semesterLastTaughtId, semesters.id))
        .where(
            and(
                eq(subdepartments.mnemonic, upperMnemonic),
                eq(courses.number, number),
            ),
        )
        .limit(1);

    if (courseRows.length === 0) return null;
    const row = courseRows[0];

    // Compute averages from reviews (non-hidden)
    const [statsRow] = await db
        .select({
            avgRating: sql<
                string | null
            >`AVG((${reviews.instructorRating} + ${reviews.enjoyability} + ${reviews.recommendability}) / 3.0)`,
            avgDifficulty: sql<string | null>`AVG(${reviews.difficulty})`,
            reviewCount: count(),
        })
        .from(reviews)
        .where(
            and(
                eq(reviews.courseId, row.id),
                eq(reviews.hidden, false),
                isNull(reviews.deletedAt),
            ),
        );

    // GPA from course_grade
    const [gpaRow] = await db
        .select({
            avgGpa: sql<string | null>`AVG(${courseGrades.average})`,
        })
        .from(courseGrades)
        .where(eq(courseGrades.courseId, row.id));

    return {
        id: row.id,
        title: row.title,
        description: row.description,
        number: row.number,
        mnemonic: row.subdepartmentMnemonic,
        combinedMnemonicNumber: row.combinedMnemonicNumber,
        subdepartment: {
            id: row.subdepartmentId,
            name: row.subdepartmentName,
            mnemonic: row.subdepartmentMnemonic,
        },
        department: { id: row.departmentId, name: row.departmentName },
        school: { id: row.schoolId, name: row.schoolName },
        semesterLastTaught: {
            id: row.semesterId,
            season: row.semesterSeason,
            year: row.semesterYear,
            label: formatSemesterLabel({
                season: row.semesterSeason,
                year: row.semesterYear,
            }),
        },
        averageRating: statsRow?.avgRating
            ? parseFloat(statsRow.avgRating)
            : null,
        averageDifficulty: statsRow?.avgDifficulty
            ? parseFloat(statsRow.avgDifficulty)
            : null,
        averageGpa: gpaRow?.avgGpa ? parseFloat(gpaRow.avgGpa) : null,
        ratingCount: Number(statsRow?.reviewCount ?? 0),
    };
}

// =============================================================================
// getCourseById
// =============================================================================

export async function getCourseById(
    id: number,
): Promise<{ mnemonic: string; number: number } | null> {
    const [course] = await db
        .select({ mnemonic: subdepartments.mnemonic, number: courses.number })
        .from(courses)
        .innerJoin(
            subdepartments,
            eq(courses.subdepartmentId, subdepartments.id),
        )
        .where(eq(courses.id, id))
        .limit(1);

    return course ?? null;
}

// =============================================================================
// getCourseInstructors
// =============================================================================

export interface CourseInstructorSummary {
    instructorId: number;
    fullName: string;
    firstName: string;
    lastName: string;
    semesterLastTaught: string;
    sectionTimes: string | null;
    rating: number | null;
    difficulty: number | null;
    gpa: number | null;
}

/**
 * Get all instructors who taught a given course, with per-(course,instructor) averages.
 * Returns instructors ordered by most-recent semester taught (desc), then name.
 * When latestOnly is true, filters to instructors who taught in the current semester.
 * When latestOnly is false, includes instructors who taught in the last 5 years.
 */
export async function getCourseInstructors(
    courseId: number,
    latestOnly: boolean = true,
): Promise<CourseInstructorSummary[]> {
    // Find distinct instructors via section_instructor for this course
    const recencyFilter = latestOnly
        ? sql`AND sem.number = (SELECT MAX(number) FROM semester)`
        : sql`AND sem.year >= (SELECT year - 5 FROM semester ORDER BY number DESC LIMIT 1)`;

    const rows = await db.execute<{
        instructor_id: number;
        first_name: string;
        last_name: string;
        full_name: string;
        latest_semester_season: string;
        latest_semester_year: number;
        section_times: string | null;
        avg_rating: string | null;
        avg_difficulty: string | null;
        avg_gpa: string | null;
    }>(sql`
        WITH instructor_semesters AS (
            SELECT DISTINCT
                i.id AS instructor_id,
                i.first_name,
                i.last_name,
                i.full_name,
                MAX(sem.number) AS max_sem_number
            FROM instructor i
            JOIN section_instructor si ON si.instructor_id = i.id
            JOIN section s ON s.id = si.section_id
            JOIN semester sem ON sem.id = s.semester_id
            WHERE s.course_id = ${courseId}
              AND i.hidden = false
              ${recencyFilter}
            GROUP BY i.id, i.first_name, i.last_name, i.full_name
        ),
        instructor_latest AS (
            SELECT
                ins.instructor_id,
                ins.first_name,
                ins.last_name,
                ins.full_name,
                sem.season AS latest_semester_season,
                sem.year AS latest_semester_year,
                sem.number AS sem_number
            FROM instructor_semesters ins
            JOIN semester sem ON sem.number = ins.max_sem_number
        ),
        instructor_times AS (
            SELECT DISTINCT ON (si.instructor_id)
                si.instructor_id,
                s.section_times
            FROM section_instructor si
            JOIN section s ON s.id = si.section_id
            JOIN semester sem ON sem.id = s.semester_id
            WHERE s.course_id = ${courseId}
            ORDER BY si.instructor_id, sem.number DESC
        ),
        instructor_ratings AS (
            SELECT
                r.instructor_id,
                AVG((r.instructor_rating + r.enjoyability + r.recommendability) / 3.0) AS avg_rating,
                AVG(r.difficulty) AS avg_difficulty
            FROM review r
            WHERE r.course_id = ${courseId}
              AND r.hidden = false AND r.deleted_at IS NULL
            GROUP BY r.instructor_id
        ),
        instructor_gpa AS (
            SELECT
                cig.instructor_id,
                AVG(cig.average) AS avg_gpa
            FROM course_instructor_grade cig
            WHERE cig.course_id = ${courseId}
            GROUP BY cig.instructor_id
        )
        SELECT
            il.instructor_id,
            il.first_name,
            il.last_name,
            il.full_name,
            il.latest_semester_season,
            il.latest_semester_year,
            it.section_times,
            ir.avg_rating,
            ir.avg_difficulty,
            ig.avg_gpa
        FROM instructor_latest il
        LEFT JOIN instructor_times it ON it.instructor_id = il.instructor_id
        LEFT JOIN instructor_ratings ir ON ir.instructor_id = il.instructor_id
        LEFT JOIN instructor_gpa ig ON ig.instructor_id = il.instructor_id
        ORDER BY il.sem_number DESC, il.last_name ASC, il.first_name ASC
    `);

    return rows.map((r) => ({
        instructorId: r.instructor_id,
        fullName: r.full_name,
        firstName: r.first_name,
        lastName: r.last_name,
        semesterLastTaught: formatSemesterLabel({
            season: r.latest_semester_season,
            year: r.latest_semester_year,
        }),
        sectionTimes: r.section_times || null,
        rating: r.avg_rating ? parseFloat(r.avg_rating) : null,
        difficulty: r.avg_difficulty ? parseFloat(r.avg_difficulty) : null,
        gpa: r.avg_gpa ? parseFloat(r.avg_gpa) : null,
    }));
}

// =============================================================================
// listCoursesBySubdepartment
// =============================================================================

export interface CourseListItem {
    id: number;
    title: string;
    description: string;
    number: number;
    mnemonic: string;
    combinedMnemonicNumber: string;
    semesterLastTaught: string | null;
    averageRating: number | null;
    averageDifficulty: number | null;
    averageGpa: number | null;
    href: string;
}

/**
 * List courses for a given subdepartment mnemonic, with computed averages.
 * Supports pagination (limit/offset) and recency filtering. Default pageSize = 25.
 */
export async function listCoursesBySubdepartment(
    mnemonic: string,
    options: { page?: number; pageSize?: number; latest?: boolean } = {},
): Promise<PaginatedResult<CourseListItem>> {
    const upperMnemonic = mnemonic.toUpperCase();
    const page = options.page ?? 1;
    const pageSize = options.pageSize ?? 25;
    const offset = (page - 1) * pageSize;
    const latest = options.latest ?? true;

    // Determine semester filter
    const semesterFilter = latest
        ? sql`AND sem.number = (SELECT MAX(s2.number) FROM semester s2)`
        : sql`AND sem.year >= (SELECT year - 5 FROM semester ORDER BY number DESC LIMIT 1)`;

    // Count total
    const [countRow] = await db.execute<{ cnt: string }>(sql`
        SELECT COUNT(*)::text AS cnt
        FROM course c
        JOIN subdepartment sd ON sd.id = c.subdepartment_id
        JOIN semester sem ON sem.id = c.semester_last_taught_id
        WHERE sd.mnemonic = ${upperMnemonic} ${semesterFilter}
    `);
    const total = parseInt(countRow?.cnt ?? "0", 10);

    // Get courses with stats
    const rows = await db.execute<{
        id: number;
        title: string;
        description: string;
        number: number;
        mnemonic: string;
        combined_mnemonic_number: string;
        semester_season: string | null;
        semester_year: number | null;
        avg_rating: string | null;
        avg_difficulty: string | null;
        avg_gpa: string | null;
    }>(sql`
        SELECT
            c.id,
            c.title,
            c.description,
            c.number,
            sd.mnemonic,
            c.combined_mnemonic_number,
            sem.season AS semester_season,
            sem.year AS semester_year,
            (
                SELECT AVG((r.instructor_rating + r.enjoyability + r.recommendability) / 3.0)
                FROM review r WHERE r.course_id = c.id AND r.hidden = false AND r.deleted_at IS NULL
            ) AS avg_rating,
            (
                SELECT AVG(r.difficulty)
                FROM review r WHERE r.course_id = c.id AND r.hidden = false AND r.deleted_at IS NULL
            ) AS avg_difficulty,
            (
                SELECT AVG(cg.average)
                FROM course_grade cg WHERE cg.course_id = c.id
            ) AS avg_gpa
        FROM course c
        JOIN subdepartment sd ON sd.id = c.subdepartment_id
        JOIN semester sem ON sem.id = c.semester_last_taught_id
        WHERE sd.mnemonic = ${upperMnemonic} ${semesterFilter}
        ORDER BY c.number ASC
        LIMIT ${pageSize} OFFSET ${offset}
    `);

    const items: CourseListItem[] = rows.map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        number: r.number,
        mnemonic: r.mnemonic,
        combinedMnemonicNumber: r.combined_mnemonic_number,
        semesterLastTaught:
            r.semester_season && r.semester_year
                ? formatSemesterLabel({
                      season: r.semester_season,
                      year: r.semester_year,
                  })
                : null,
        averageRating: r.avg_rating ? parseFloat(r.avg_rating) : null,
        averageDifficulty: r.avg_difficulty
            ? parseFloat(r.avg_difficulty)
            : null,
        averageGpa: r.avg_gpa ? parseFloat(r.avg_gpa) : null,
        href: `/${r.mnemonic}/${r.number}`,
    }));

    return paginate(items, total, page, pageSize);
}

// =============================================================================
// getCourseDisciplines
// =============================================================================

/**
 * Get discipline names for a course.
 */
export async function getCourseDisciplines(
    courseId: number,
): Promise<string[]> {
    const rows = await db
        .select({ name: disciplines.name })
        .from(courseDisciplines)
        .innerJoin(
            disciplines,
            eq(courseDisciplines.disciplineId, disciplines.id),
        )
        .where(eq(courseDisciplines.courseId, courseId));

    return rows.map((r) => r.name);
}

// =============================================================================
// getLatestSemesterLabel
// =============================================================================

/**
 * Get the label of the latest semester (most recent by number).
 */
export async function getLatestSemesterLabel(): Promise<string> {
    const [row] = await db.execute<{ season: string; year: number }>(sql`
        SELECT season, year FROM semester ORDER BY number DESC LIMIT 1
    `);
    if (!row) return "Current Semester";
    return formatSemesterLabel({ season: row.season, year: row.year });
}

// =============================================================================
// getSectionsForCourseInstructor
// =============================================================================

export interface SectionData {
    number: string;
    type: string;
    units: string | null;
    times: string | null;
    enrollmentTaken: number;
    enrollmentLimit: number;
    waitlistTaken: number;
    waitlistLimit: number;
    isLecture: boolean;
}

/**
 * Get sections for a course-instructor pair in the latest semester.
 * Returns empty array if the instructor didn't teach in the current semester.
 */
export async function getSectionsForCourseInstructor(
    courseId: number,
    instructorId: number,
): Promise<{
    sections: SectionData[];
    semCode: string;
    isCurrentSemester: boolean;
}> {
    const rows = await db.execute<{
        sis_section_number: number;
        section_type: string;
        units: string;
        section_times: string;
        enrollment_taken: number | null;
        enrollment_limit: number | null;
        waitlist_taken: number | null;
        waitlist_limit: number | null;
        sem_number: number;
        latest_sem_number: number;
    }>(sql`
        WITH latest_sem AS (
            SELECT number FROM semester ORDER BY number DESC LIMIT 1
        ),
        pair_latest_sem AS (
            SELECT MAX(sem.number) AS sem_number
            FROM section s
            JOIN section_instructor si ON si.section_id = s.id
            JOIN semester sem ON sem.id = s.semester_id
            WHERE s.course_id = ${courseId} AND si.instructor_id = ${instructorId}
        )
        SELECT
            s.sis_section_number,
            s.section_type,
            s.units,
            s.section_times,
            s.enrollment_taken,
            s.enrollment_limit,
            s.waitlist_taken,
            s.waitlist_limit,
            pls.sem_number,
            ls.number AS latest_sem_number
        FROM section s
        JOIN section_instructor si ON si.section_id = s.id
        JOIN semester sem ON sem.id = s.semester_id
        CROSS JOIN pair_latest_sem pls
        CROSS JOIN latest_sem ls
        WHERE s.course_id = ${courseId}
          AND si.instructor_id = ${instructorId}
          AND sem.number = pls.sem_number
        ORDER BY s.sis_section_number ASC
    `);

    if (rows.length === 0) {
        return { sections: [], semCode: "", isCurrentSemester: false };
    }

    const isCurrentSemester = rows[0].sem_number === rows[0].latest_sem_number;
    const semCode = String(rows[0].sem_number);

    const sectionList: SectionData[] = rows.map((r) => ({
        number: String(r.sis_section_number),
        type: r.section_type || "Section",
        units: r.units || null,
        times: r.section_times ? r.section_times.replace(/,\s*$/, "") : null,
        enrollmentTaken: r.enrollment_taken ?? 0,
        enrollmentLimit: r.enrollment_limit ?? 0,
        waitlistTaken: r.waitlist_taken ?? 0,
        waitlistLimit: r.waitlist_limit ?? 0,
        isLecture:
            !r.section_type || r.section_type.toLowerCase().startsWith("lec"),
    }));

    return { sections: sectionList, semCode, isCurrentSemester };
}

// =============================================================================
// getReviewLLMSummary
// =============================================================================

export interface ReviewSummaryData {
    summaryText: string;
    updatedAt: string;
    sourceReviewCount: number;
}

/**
 * Get the LLM-generated review summary for a course-instructor pair.
 * Returns null if no summary exists.
 */
export async function getReviewLLMSummary(
    courseId: number,
    instructorId: number,
): Promise<ReviewSummaryData | null> {
    const [row] = await db
        .select({
            summaryText: reviewLlmSummaries.summaryText,
            updatedAt: reviewLlmSummaries.updatedAt,
            sourceReviewCount: reviewLlmSummaries.sourceReviewCount,
        })
        .from(reviewLlmSummaries)
        .where(
            and(
                eq(reviewLlmSummaries.courseId, courseId),
                eq(reviewLlmSummaries.instructorId, instructorId),
            ),
        )
        .limit(1);

    if (!row) return null;

    return {
        summaryText: row.summaryText,
        updatedAt: row.updatedAt,
        sourceReviewCount: row.sourceReviewCount,
    };
}

// =============================================================================
// getSemesterLastTaughtForPair
// =============================================================================

/**
 * Get the semester label for the last time a given instructor taught a given course.
 */
export async function getSemesterLastTaughtForPair(
    courseId: number,
    instructorId: number,
): Promise<string | null> {
    const [row] = await db.execute<{ season: string; year: number }>(sql`
        SELECT sem.season, sem.year
        FROM section s
        JOIN section_instructor si ON si.section_id = s.id
        JOIN semester sem ON sem.id = s.semester_id
        WHERE s.course_id = ${courseId} AND si.instructor_id = ${instructorId}
        ORDER BY sem.number DESC
        LIMIT 1
    `);

    if (!row) return null;
    return formatSemesterLabel({ season: row.season, year: row.year });
}
