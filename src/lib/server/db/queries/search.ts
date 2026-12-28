/**
 * Search queries — trigram-based search for courses, instructors, and subdepartments.
 * Uses pg_trgm similarity() and the GIN indexes defined in the schema.
 */
import { db } from "../index";
import { sql } from "drizzle-orm";
import { formatSemesterLabel } from "./helpers";

// =============================================================================
// Search Result Types
// =============================================================================

export interface CourseSearchResult {
    id: number;
    mnemonic: string;
    number: number;
    title: string;
    combinedMnemonicNumber: string;
    description: string;
    semesterLastTaught: string;
    averageRating: number | null;
    averageDifficulty: number | null;
    averageGpa: number | null;
    href: string;
    similarity: number;
}

export interface InstructorSearchResult {
    id: number;
    firstName: string;
    lastName: string;
    fullName: string;
    averageRating: number | null;
    averageDifficulty: number | null;
    averageGpa: number | null;
    href: string;
    similarity: number;
}

export interface SubdepartmentSearchResult {
    id: number;
    mnemonic: string;
    name: string;
    departmentName: string;
    href: string;
    similarity: number;
}

// =============================================================================
// searchCourses
// =============================================================================

/**
 * Search courses by trigram similarity on combined_mnemonic_number and title.
 * Uses the GIN indexes on course.combined_mnemonic_number and course.title.
 */
export async function searchCourses(
    q: string,
    options: { limit?: number } = {},
): Promise<CourseSearchResult[]> {
    const limit = options.limit ?? 20;
    const query = q.trim();
    if (!query) return [];

    const rows = await db.execute<{
        id: number;
        mnemonic: string;
        number: number;
        title: string;
        combined_mnemonic_number: string;
        description: string;
        semester_season: string;
        semester_year: number;
        avg_rating: string | null;
        avg_difficulty: string | null;
        avg_gpa: string | null;
        sim: string;
    }>(sql`
        SELECT
            c.id,
            sd.mnemonic,
            c.number,
            c.title,
            c.combined_mnemonic_number,
            c.description,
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
            ) AS avg_gpa,
            GREATEST(
                similarity(c.combined_mnemonic_number, ${query}),
                similarity(c.title, ${query})
            ) AS sim
        FROM course c
        JOIN subdepartment sd ON sd.id = c.subdepartment_id
        JOIN semester sem ON sem.id = c.semester_last_taught_id
        WHERE c.combined_mnemonic_number % ${query}
           OR c.title % ${query}
        ORDER BY sim DESC
        LIMIT ${limit}
    `);

    return rows.map((r) => ({
        id: r.id,
        mnemonic: r.mnemonic,
        number: r.number,
        title: r.title,
        combinedMnemonicNumber: r.combined_mnemonic_number,
        description: r.description,
        semesterLastTaught: formatSemesterLabel({
            season: r.semester_season,
            year: r.semester_year,
        }),
        averageRating: r.avg_rating ? parseFloat(r.avg_rating) : null,
        averageDifficulty: r.avg_difficulty
            ? parseFloat(r.avg_difficulty)
            : null,
        averageGpa: r.avg_gpa ? parseFloat(r.avg_gpa) : null,
        href: `/${r.mnemonic}/${r.number}`,
        similarity: parseFloat(r.sim),
    }));
}

// =============================================================================
// searchInstructors
// =============================================================================

/**
 * Search instructors by trigram similarity on full_name, first_name, last_name.
 * Uses the GIN indexes on instructor columns.
 */
export async function searchInstructors(
    q: string,
    options: { limit?: number } = {},
): Promise<InstructorSearchResult[]> {
    const limit = options.limit ?? 20;
    const query = q.trim();
    if (!query) return [];

    const rows = await db.execute<{
        id: number;
        first_name: string;
        last_name: string;
        full_name: string;
        avg_rating: string | null;
        avg_difficulty: string | null;
        avg_gpa: string | null;
        sim: string;
    }>(sql`
        SELECT
            i.id,
            i.first_name,
            i.last_name,
            i.full_name,
            (
                SELECT AVG((r.instructor_rating + r.enjoyability + r.recommendability) / 3.0)
                FROM review r WHERE r.instructor_id = i.id AND r.hidden = false AND r.deleted_at IS NULL
            ) AS avg_rating,
            (
                SELECT AVG(r.difficulty)
                FROM review r WHERE r.instructor_id = i.id AND r.hidden = false AND r.deleted_at IS NULL
            ) AS avg_difficulty,
            (
                SELECT AVG(cig.average)
                FROM course_instructor_grade cig WHERE cig.instructor_id = i.id
            ) AS avg_gpa,
            GREATEST(
                similarity(i.full_name, ${query}),
                similarity(i.first_name, ${query}),
                similarity(i.last_name, ${query})
            ) AS sim
        FROM instructor i
        WHERE i.hidden = false
          AND (i.full_name % ${query} OR i.first_name % ${query} OR i.last_name % ${query})
        ORDER BY sim DESC
        LIMIT ${limit}
    `);

    return rows.map((r) => ({
        id: r.id,
        firstName: r.first_name,
        lastName: r.last_name,
        fullName: r.full_name,
        averageRating: r.avg_rating ? parseFloat(r.avg_rating) : null,
        averageDifficulty: r.avg_difficulty
            ? parseFloat(r.avg_difficulty)
            : null,
        averageGpa: r.avg_gpa ? parseFloat(r.avg_gpa) : null,
        href: `/instructor/${r.id}`,
        similarity: parseFloat(r.sim),
    }));
}

// =============================================================================
// searchSubdepartments
// =============================================================================

/**
 * Search subdepartments by mnemonic or name similarity.
 */
export async function searchSubdepartments(
    q: string,
    options: { limit?: number } = {},
): Promise<SubdepartmentSearchResult[]> {
    const limit = options.limit ?? 10;
    const query = q.trim();
    if (!query) return [];

    const rows = await db.execute<{
        id: number;
        mnemonic: string;
        name: string;
        department_name: string;
        sim: string;
    }>(sql`
        SELECT
            sd.id,
            sd.mnemonic,
            sd.name,
            d.name AS department_name,
            GREATEST(
                similarity(sd.mnemonic, ${query}),
                similarity(sd.name, ${query})
            ) AS sim
        FROM subdepartment sd
        JOIN department d ON d.id = sd.department_id
        WHERE sd.mnemonic % ${query} OR sd.name % ${query}
        ORDER BY sim DESC
        LIMIT ${limit}
    `);

    return rows.map((r) => ({
        id: r.id,
        mnemonic: r.mnemonic,
        name: r.name,
        departmentName: r.department_name,
        href: `/${r.mnemonic}`,
        similarity: parseFloat(r.sim),
    }));
}

// =============================================================================
// searchAll (combined autocomplete endpoint)
// =============================================================================

export interface SearchAllResult {
    courses: CourseSearchResult[];
    instructors: InstructorSearchResult[];
    subdepartments: SubdepartmentSearchResult[];
}

/**
 * Combined search for the autocomplete endpoint.
 * Returns top results from each category.
 */
export async function searchAll(
    q: string,
    options: {
        courseLimit?: number;
        instructorLimit?: number;
        subdeptLimit?: number;
    } = {},
): Promise<SearchAllResult> {
    const courseLimit = options.courseLimit ?? 5;
    const instructorLimit = options.instructorLimit ?? 5;
    const subdeptLimit = options.subdeptLimit ?? 3;

    const [courseResults, instructorResults, subdeptResults] =
        await Promise.all([
            searchCourses(q, { limit: courseLimit }),
            searchInstructors(q, { limit: instructorLimit }),
            searchSubdepartments(q, { limit: subdeptLimit }),
        ]);

    return {
        courses: courseResults,
        instructors: instructorResults,
        subdepartments: subdeptResults,
    };
}
