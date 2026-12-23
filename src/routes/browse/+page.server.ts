import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import {
    getSchoolsWithDepartments,
    advancedSearch,
    type AdvancedSearchFilters,
    type AdvancedSearchCourse,
    type BrowseSchool,
    type PaginatedResult,
} from "$lib/server/db/queries";
import { setPublicCache, browseTag } from "$lib/server/cache";
import { db } from "$lib/server/db";
import { sql } from "drizzle-orm";

// =============================================================================
// Reference data queries for the AdvancedSearchForm dropdowns
// =============================================================================

async function getSemesterChoices(): Promise<Array<[string, string]>> {
    const rows = await db.execute<{ id: number; season: string; year: number }>(
        sql`SELECT id, season, year FROM semester ORDER BY number DESC`,
    );
    return rows.map((r) => [
        String(r.id),
        `${r.season.charAt(0).toUpperCase() + r.season.slice(1).toLowerCase()} ${r.year}`,
    ]);
}

async function getSchoolChoices(): Promise<Array<[string, string]>> {
    const rows = await db.execute<{ id: number; name: string }>(
        sql`SELECT id, name FROM school ORDER BY name ASC`,
    );
    return rows.map((r) => [String(r.id), r.name]);
}

async function getSubjectChoices(): Promise<Array<[string, string]>> {
    const rows = await db.execute<{
        id: number;
        mnemonic: string;
        name: string;
    }>(sql`SELECT id, mnemonic, name FROM subdepartment ORDER BY mnemonic ASC`);
    return rows.map((r) => [String(r.id), `${r.mnemonic} - ${r.name}`]);
}

async function getDisciplineChoices(): Promise<Array<[string, string]>> {
    const rows = await db.execute<{ id: number; name: string }>(
        sql`SELECT id, name FROM discipline ORDER BY name ASC`,
    );
    return rows.map((r) => [String(r.id), r.name]);
}

// Static choices (no DB query needed)
const SORT_CHOICES: Array<[string, string]> = [
    ["number", "Course # (A-Z)"],
    ["rating", "Rating (High-Low)"],
    ["gpa", "GPA (High-Low)"],
    ["difficulty", "Difficulty (Low-High)"],
];

const DAYS_CHOICES: Array<[string, string]> = [
    ["monday", "M"],
    ["tuesday", "T"],
    ["wednesday", "W"],
    ["thursday", "Th"],
    ["friday", "F"],
];

// =============================================================================
// Detect if any advanced-search query params are present
// =============================================================================

const ADVANCED_SEARCH_PARAMS = [
    "semester",
    "school",
    "subject",
    "sort",
    "discipline",
    "days",
    "course_number",
    "title",
    "min_gpa",
    "component",
    "instructor",
    "description",
    "units_min",
    "units_max",
    "open_sections",
    "start_time",
    "end_time",
] as const;

function hasSearchParams(url: URL): boolean {
    return ADVANCED_SEARCH_PARAMS.some((p) => url.searchParams.has(p));
}

// =============================================================================
// Reorder schools so CLAS and SEAS appear first
// =============================================================================

function reorderSchools(schools: BrowseSchool[]): BrowseSchool[] {
    const clasNames = [
        "College of Arts & Sciences",
        "College of Arts and Sciences",
    ];
    const seasNames = [
        "School of Engineering & Applied Science",
        "School of Engineering and Applied Science",
    ];

    const clas = schools.find((s) => clasNames.some((n) => s.name.includes(n)));
    const seas = schools.find((s) => seasNames.some((n) => s.name.includes(n)));
    const rest = schools.filter((s) => s !== clas && s !== seas);

    const ordered: BrowseSchool[] = [];
    if (clas) ordered.push(clas);
    if (seas) ordered.push(seas);
    ordered.push(...rest);
    return ordered;
}

// =============================================================================
// Load function — ANONYMOUS (donut-hole: no cookies/session)
// =============================================================================

export const load: PageServerLoad = async ({ url, setHeaders }) => {
    const isSearching = hasSearchParams(url);

    function numericFilter(
        name: string,
        maximum = Infinity,
    ): number | undefined {
        const raw = url.searchParams.get(name)?.trim();
        if (!raw) return undefined;
        const value = Number(raw);
        if (
            !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw) ||
            !Number.isFinite(value) ||
            value < 0 ||
            value > maximum
        ) {
            error(
                400,
                `${name} must be a nonnegative number${maximum === Infinity ? "" : ` no greater than ${maximum}`}`,
            );
        }
        return value;
    }

    function idFilter(name: string): number | undefined {
        const raw = url.searchParams.get(name)?.trim();
        if (!raw) return undefined;
        const id = Number(raw);
        if (
            !/^\d+$/.test(raw) ||
            !Number.isSafeInteger(id) ||
            id <= 0 ||
            id > 2147483647
        ) {
            error(400, `${name} must be a positive integer ID`);
        }
        return id;
    }

    function timeFilter(name: string): string | undefined {
        const value = url.searchParams.get(name)?.trim();
        if (!value) return undefined;
        if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) {
            error(400, `${name} must be a valid HH:MM time`);
        }
        return value;
    }

    const semesterId = idFilter("semester");
    const schoolId = idFilter("school");
    const subdepartmentId = idFilter("subject");
    const unitsMin = numericFilter("units_min");
    const unitsMax = numericFilter("units_max");
    const minGpa = numericFilter("min_gpa", 4);
    const startTime = timeFilter("start_time");
    const endTime = timeFilter("end_time");
    if (
        unitsMin !== undefined &&
        unitsMax !== undefined &&
        unitsMin > unitsMax
    ) {
        error(400, "units_min must be less than or equal to units_max");
    }
    if (startTime && endTime && startTime >= endTime) {
        error(400, "start_time must be earlier than end_time");
    }

    // Always load the schools grid + form choices in parallel
    const [
        schoolsRaw,
        semesterChoices,
        schoolChoices,
        subjectChoices,
        disciplineChoices,
    ] = await Promise.all([
        getSchoolsWithDepartments(),
        getSemesterChoices(),
        getSchoolChoices(),
        getSubjectChoices(),
        getDisciplineChoices(),
    ]);

    // Reorder schools: CLAS and SEAS first
    const schools = reorderSchools(schoolsRaw);

    // Parse current filter values from URL
    const values = {
        semester: url.searchParams.get("semester") ?? undefined,
        school: url.searchParams.get("school") ?? undefined,
        subject: url.searchParams.get("subject") ?? undefined,
        sort: url.searchParams.get("sort") ?? undefined,
        discipline: url.searchParams.get("discipline") ?? undefined,
        days: url.searchParams.get("days") ?? undefined,
        course_number: url.searchParams.get("course_number") ?? undefined,
        title: url.searchParams.get("title") ?? undefined,
        min_gpa: url.searchParams.get("min_gpa") ?? undefined,
        component: url.searchParams.get("component") ?? undefined,
        instructor: url.searchParams.get("instructor") ?? undefined,
        description: url.searchParams.get("description") ?? undefined,
        units_min: url.searchParams.get("units_min") ?? undefined,
        units_max: url.searchParams.get("units_max") ?? undefined,
        open_sections: url.searchParams.get("open_sections") ?? undefined,
        start_time: url.searchParams.get("start_time") ?? undefined,
        end_time: url.searchParams.get("end_time") ?? undefined,
    };

    // If advanced-search params present, run the search
    let searchResults: PaginatedResult<AdvancedSearchCourse> | null = null;

    if (isSearching) {
        const page = Math.max(
            1,
            parseInt(url.searchParams.get("page") ?? "1", 10) || 1,
        );

        const filters: AdvancedSearchFilters = {
            semesterId,
            schoolId,
            subdepartmentId,
            unitsMin,
            unitsMax,
            minGpa,
            startTime,
            endTime,
            description: values.description?.trim() || undefined,
            instructor: values.instructor?.trim() || undefined,
            component: values.component?.trim() || undefined,
            openSections: values.open_sections === "on",
        };

        if (values.discipline) {
            const ids = values.discipline
                .split(",")
                .map((value) => Number(value.trim()));
            if (ids.some((id) => !Number.isSafeInteger(id) || id <= 0)) {
                error(400, "discipline must contain positive integer IDs");
            }
            filters.disciplineIds = [...new Set(ids)];
        }
        if (values.days) {
            filters.days = values.days.split(",").filter(Boolean);
        }
        if (values.sort) {
            const validSorts = [
                "number",
                "rating",
                "difficulty",
                "gpa",
            ] as const;
            if (
                validSorts.includes(values.sort as (typeof validSorts)[number])
            ) {
                filters.sort = values.sort as AdvancedSearchFilters["sort"];
                filters.sortOrder =
                    values.sort === "rating" || values.sort === "gpa"
                        ? "desc"
                        : "asc";
            }
        }
        filters.courseNumber = values.course_number?.trim() || undefined;
        filters.query = values.title?.trim() || undefined;

        searchResults = await advancedSearch(filters, { page });
    }

    // Set public cache headers (anonymous page)
    setPublicCache(setHeaders, [browseTag()]);

    const paginationParams = new URLSearchParams(url.searchParams);
    paginationParams.delete("page");
    const paginationQuery = paginationParams.toString();
    const paginationBaseHref = paginationQuery
        ? `/browse?${paginationQuery}`
        : "/browse";

    return {
        paginationBaseHref,
        schools,
        searchResults,
        isSearching,
        formChoices: {
            semesterChoices,
            schoolChoices,
            subjectChoices,
            sortChoices: SORT_CHOICES,
            disciplineChoices,
            daysChoices: DAYS_CHOICES,
        },
        values,
    };
};
