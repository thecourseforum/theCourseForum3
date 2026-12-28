/**
 * Department queries — data access for the /department/[id] page.
 * Aggregates all subdepartments' courses under a single department.
 */
import { db } from "../index";
import { sql } from "drizzle-orm";
import { formatSemesterLabel } from "./helpers";
import type { CourseListItem } from "./courses";

// =============================================================================
// getDepartmentById
// =============================================================================

export interface DepartmentInfo {
    id: number;
    name: string;
    schoolName: string;
    schoolId: number;
}

/**
 * Get department info by id, including its school name.
 * Returns null if not found.
 */
export async function getDepartmentById(
    id: number,
): Promise<DepartmentInfo | null> {
    const rows = await db.execute<{
        id: number;
        name: string;
        school_name: string;
        school_id: number;
    }>(sql`
        SELECT
            d.id,
            d.name,
            s.name AS school_name,
            s.id AS school_id
        FROM department d
        JOIN school s ON s.id = d.school_id
        WHERE d.id = ${id}
        LIMIT 1
    `);

    if (rows.length === 0) return null;
    const row = rows[0];
    return {
        id: row.id,
        name: row.name,
        schoolName: row.school_name,
        schoolId: row.school_id,
    };
}

// =============================================================================
// listCoursesByDepartment
// =============================================================================

export interface DepartmentCoursesResult {
    courses: CourseListItem[];
    total: number;
}

/**
 * List all courses across ALL subdepartments of a department as a SINGLE FLAT
 * list ordered by course number (tcf2: order_by("number", "subdepartment__name")
 * — subjects mixed together, not grouped). Honors the recency filter:
 * - latest=true: only courses taught in the latest semester
 * - latest=false: courses taught in the last 5 years
 */
export async function listCoursesByDepartment(
    departmentId: number,
    opts?: { latest?: boolean },
): Promise<DepartmentCoursesResult> {
    const latest = opts?.latest ?? true;

    // Determine semester filter (same logic as listCoursesBySubdepartment)
    const semesterFilter = latest
        ? sql`AND sem.number = (SELECT MAX(s2.number) FROM semester s2)`
        : sql`AND sem.year >= (SELECT year - 5 FROM semester ORDER BY number DESC LIMIT 1)`;

    // Get courses with stats, ordered by subdepartment mnemonic then course number
    const rows = await db.execute<{
        id: number;
        title: string;
        description: string;
        number: number;
        mnemonic: string;
        subdept_name: string;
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
            sd.name AS subdept_name,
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
        WHERE sd.department_id = ${departmentId} ${semesterFilter}
        ORDER BY c.number ASC, sd.name ASC
    `);

    // Flat list ordered by course number — subjects mixed together (tcf2 behavior),
    // NOT grouped by subdepartment.
    const courses: CourseListItem[] = rows.map((r) => ({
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

    return { courses, total: courses.length };
}
