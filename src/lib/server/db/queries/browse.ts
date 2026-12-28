/**
 * Browse queries — data access for school/department/subject grid and advanced search.
 */
import { db } from "../index";
import { sql, type SQL } from "drizzle-orm";
import { paginate, type PaginatedResult } from "./helpers";

// =============================================================================
// getSchoolsWithDepartments
// =============================================================================

export interface BrowseDepartment {
    id: number;
    name: string;
    subdepartments: Array<{
        id: number;
        mnemonic: string;
        name: string;
        href: string;
    }>;
}

export interface BrowseSchool {
    id: number;
    name: string;
    departments: BrowseDepartment[];
}

/**
 * Get all schools with their departments and subdepartments.
 * Shaped for the /browse page (SchoolSection → DepartmentCard grid).
 */
export async function getSchoolsWithDepartments(): Promise<BrowseSchool[]> {
    const rows = await db.execute<{
        school_id: number;
        school_name: string;
        dept_id: number;
        dept_name: string;
        subdept_id: number;
        subdept_mnemonic: string;
        subdept_name: string;
    }>(sql`
        SELECT
            s.id AS school_id,
            s.name AS school_name,
            d.id AS dept_id,
            d.name AS dept_name,
            sd.id AS subdept_id,
            sd.mnemonic AS subdept_mnemonic,
            sd.name AS subdept_name
        FROM school s
        JOIN department d ON d.school_id = s.id
        JOIN subdepartment sd ON sd.department_id = d.id
        ORDER BY s.name ASC, d.name ASC, sd.mnemonic ASC
    `);

    // Group by school → department → subdepartments
    const schoolMap = new Map<number, BrowseSchool>();

    for (const row of rows) {
        let school = schoolMap.get(row.school_id);
        if (!school) {
            school = {
                id: row.school_id,
                name: row.school_name,
                departments: [],
            };
            schoolMap.set(row.school_id, school);
        }

        let dept = school.departments.find((d) => d.id === row.dept_id);
        if (!dept) {
            dept = { id: row.dept_id, name: row.dept_name, subdepartments: [] };
            school.departments.push(dept);
        }

        dept.subdepartments.push({
            id: row.subdept_id,
            mnemonic: row.subdept_mnemonic,
            name: row.subdept_name,
            href: `/${row.subdept_mnemonic}`,
        });
    }

    return Array.from(schoolMap.values());
}

// =============================================================================
// advancedSearch
// =============================================================================

export interface AdvancedSearchFilters {
    query?: string;
    courseNumber?: string;
    description?: string;
    instructor?: string;
    component?: string;
    openSections?: boolean;
    unitsMin?: number;
    unitsMax?: number;
    startTime?: string;
    endTime?: string;
    minGpa?: number;
    semesterId?: number;
    schoolId?: number;
    subdepartmentId?: number;
    disciplineIds?: number[];
    days?: string[]; // e.g. ['monday', 'wednesday']
    sort?: "number" | "rating" | "difficulty" | "gpa";
    sortOrder?: "asc" | "desc";
}

export interface AdvancedSearchCourse {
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

function containsPattern(value: string): string {
    return `%${value.replace(/[!%_]/g, "!$&")}%`;
}

/**
 * Advanced search with structured course and section filters.
 * Supports pagination.
 *
 * Builds a dynamic query using drizzle's sql tagged template for proper parameterization.
 */
export async function advancedSearch(
    filters: AdvancedSearchFilters,
    options: { page?: number; pageSize?: number } = {},
): Promise<PaginatedResult<AdvancedSearchCourse>> {
    const page = options.page ?? 1;
    const pageSize = options.pageSize ?? 25;
    const offset = (page - 1) * pageSize;

    // Build WHERE fragments using drizzle sql`` (parameterized)
    const conditions: SQL[] = [sql`1=1`];

    if (filters.query) {
        conditions.push(
            sql`(c.combined_mnemonic_number % ${filters.query} OR c.title % ${filters.query})`,
        );
    }

    const courseNumber = filters.courseNumber?.trim();
    if (courseNumber) {
        conditions.push(
            sql`c.number::text LIKE ${containsPattern(courseNumber)} ESCAPE '!'`,
        );
    }

    const description = filters.description?.trim();
    const instructor = filters.instructor?.trim();
    const component = filters.component?.trim();
    // Column names come only from this fixed allowlist; all values stay bound.
    const weekdayColumns: Record<string, SQL> = {
        monday: sql`st.monday`,
        tuesday: sql`st.tuesday`,
        wednesday: sql`st.wednesday`,
        thursday: sql`st.thursday`,
        friday: sql`st.friday`,
    };
    const dayConditions = [...new Set(filters.days ?? [])]
        .filter((day) => Object.hasOwn(weekdayColumns, day))
        .map((day) => sql`${weekdayColumns[day]} = true`);

    if (description) {
        conditions.push(
            sql`c.description ILIKE ${containsPattern(description)} ESCAPE '!'`,
        );
    }

    if (
        instructor ||
        component ||
        dayConditions.length > 0 ||
        filters.openSections ||
        filters.unitsMin !== undefined ||
        filters.unitsMax !== undefined ||
        filters.startTime ||
        filters.endTime
    ) {
        // All section filters must match the same section in the selected semester,
        // or the course's last-taught semester when no term is selected.
        const sectionConditions: SQL[] = [
            sql`sec.course_id = c.id`,
            filters.semesterId
                ? sql`sec.semester_id = ${filters.semesterId}`
                : sql`sec.semester_id = c.semester_last_taught_id`,
        ];

        if (instructor) {
            sectionConditions.push(sql`EXISTS (
                SELECT 1
                FROM section_instructor si
                JOIN instructor i ON i.id = si.instructor_id
                WHERE si.section_id = sec.id
                  AND i.hidden = false
                  AND i.full_name ILIKE ${containsPattern(instructor)} ESCAPE '!'
            )`);
        }

        if (component) {
            sectionConditions.push(
                sql`sec.section_type ILIKE ${containsPattern(component)} ESCAPE '!'`,
            );
        }
        if (dayConditions.length > 0) {
            sectionConditions.push(sql`EXISTS (
                SELECT 1 FROM section_time st
                WHERE st.section_id = sec.id
                  AND (${sql.join(dayConditions, sql` OR `)})
            )`);
        }

        if (filters.openSections) {
            sectionConditions.push(
                sql`sec.enrollment_taken < sec.enrollment_limit`,
            );
        }

        // Match any available credit value in the requested range.
        if (filters.unitsMin !== undefined) {
            sectionConditions.push(
                sql`sec.units_max >= ${filters.unitsMin}::numeric`,
            );
        }
        if (filters.unitsMax !== undefined) {
            sectionConditions.push(
                sql`sec.units_min <= ${filters.unitsMax}::numeric`,
            );
        }
        if (filters.startTime || filters.endTime) {
            const timeConditions: SQL[] = [];
            if (filters.startTime) {
                timeConditions.push(
                    sql`st.start_time >= ${filters.startTime}::time`,
                );
            }
            if (filters.endTime) {
                timeConditions.push(
                    sql`st.end_time <= ${filters.endTime}::time`,
                );
            }
            sectionConditions.push(sql`EXISTS (
                SELECT 1 FROM section_time st
                WHERE st.section_id = sec.id
                  AND ${sql.join(timeConditions, sql` AND `)}
            )`);
        }

        conditions.push(sql`EXISTS (
            SELECT 1
            FROM section sec
            WHERE ${sql.join(sectionConditions, sql` AND `)}
        )`);
    }

    if (filters.semesterId) {
        conditions.push(sql`EXISTS (
            SELECT 1 FROM section semester_section
            WHERE semester_section.course_id = c.id
              AND semester_section.semester_id = ${filters.semesterId}
        )`);
    }

    if (filters.minGpa !== undefined) {
        conditions.push(sql`(
            SELECT AVG(cg.average) FROM course_grade cg WHERE cg.course_id = c.id
        ) >= ${filters.minGpa}`);
    }

    if (filters.schoolId) {
        conditions.push(sql`sch.id = ${filters.schoolId}`);
    }

    if (filters.subdepartmentId) {
        conditions.push(sql`sd.id = ${filters.subdepartmentId}`);
    }

    if (filters.disciplineIds?.length) {
        const disciplineIds = sql.join(
            filters.disciplineIds.map((id) => sql`${id}`),
            sql`, `,
        );
        conditions.push(sql`EXISTS (
            SELECT 1 FROM course_discipline cd
            WHERE cd.course_id = c.id AND cd.discipline_id IN (${disciplineIds})
        )`);
    }

    // Combine conditions with AND
    const whereClause = sql.join(conditions, sql` AND `);

    // ORDER BY (safe — enum-only values, no user strings)
    const sortOrder = filters.sortOrder === "desc" ? "DESC" : "ASC";
    let orderByRaw: string;
    switch (filters.sort) {
        case "rating":
            orderByRaw = `avg_rating ${sortOrder} NULLS LAST`;
            break;
        case "difficulty":
            orderByRaw = `avg_difficulty ${sortOrder} NULLS LAST`;
            break;
        case "gpa":
            orderByRaw = `avg_gpa ${sortOrder} NULLS LAST`;
            break;
        case "number":
        default:
            orderByRaw = `sd.mnemonic ASC, c.number ${sortOrder}`;
            break;
    }

    // Stable ordering prevents equal-valued results from moving across pages.
    orderByRaw += ", c.id ASC";

    // Count
    const countRows = await db.execute<{ cnt: string }>(sql`
        SELECT COUNT(*)::text AS cnt
        FROM course c
        JOIN subdepartment sd ON sd.id = c.subdepartment_id
        JOIN department d ON d.id = sd.department_id
        JOIN school sch ON sch.id = d.school_id
        WHERE ${whereClause}
    `);
    const total = parseInt(countRows[0]?.cnt ?? "0", 10);

    // Results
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
        JOIN department d ON d.id = sd.department_id
        JOIN school sch ON sch.id = d.school_id
        JOIN semester sem ON sem.id = c.semester_last_taught_id
        WHERE ${whereClause}
        ORDER BY ${sql.raw(orderByRaw)}
        LIMIT ${pageSize} OFFSET ${offset}
    `);

    const items: AdvancedSearchCourse[] = rows.map((r) => {
        const semLabel =
            r.semester_season && r.semester_year
                ? `${r.semester_season.charAt(0).toUpperCase() + r.semester_season.slice(1).toLowerCase()} ${r.semester_year}`
                : null;
        return {
            id: r.id,
            title: r.title,
            description: r.description,
            number: r.number,
            mnemonic: r.mnemonic,
            combinedMnemonicNumber: r.combined_mnemonic_number,
            semesterLastTaught: semLabel,
            averageRating: r.avg_rating ? parseFloat(r.avg_rating) : null,
            averageDifficulty: r.avg_difficulty
                ? parseFloat(r.avg_difficulty)
                : null,
            averageGpa: r.avg_gpa != null ? parseFloat(r.avg_gpa) : null,
            href: `/${r.mnemonic}/${r.number}`,
        };
    });

    return paginate(items, total, page, pageSize);
}
