/**
 * Canonical cache tag constructors.
 *
 * Every page load and every write endpoint MUST use these helpers to compute
 * tags — they are the single source of truth for cache-tag strings. This
 * ensures that the tags emitted in Cache-Tag headers exactly match the tags
 * passed to purgeTags() on invalidation.
 */

// ─── Atomic tag constructors ───────────────────────────────────────────────

/** Tag for a specific course (e.g. `course:123`) */
export function courseTag(courseId: number | string): string {
    return `course:${courseId}`;
}

/** Tag for a specific instructor (e.g. `instructor:45`) */
export function instructorTag(instructorId: number | string): string {
    return `instructor:${instructorId}`;
}

/** Tag for a course+instructor pair (e.g. `course-instructor:123:45`) */
export function courseInstructorTag(
    courseId: number | string,
    instructorId: number | string,
): string {
    return `course-instructor:${courseId}:${instructorId}`;
}

/** Tag for a subdepartment mnemonic (e.g. `subdept:CS`) */
export function subdeptTag(mnemonic: string): string {
    return `subdept:${mnemonic.toUpperCase()}`;
}

/** Tag for a department (e.g. `dept:7`) */
export function deptTag(deptId: number | string): string {
    return `dept:${deptId}`;
}

/** Tag for a school (e.g. `school:2`) */
export function schoolTag(schoolId: number | string): string {
    return `school:${schoolId}`;
}

/** Tag for a user's review list (e.g. `user-reviews:abc123`) */
export function userReviewsTag(userId: string): string {
    return `user-reviews:${userId}`;
}

/** Broad tag for all search results */
export function searchTag(): string {
    return "search";
}

/** Broad tag for all browse pages */
export function browseTag(): string {
    return "browse";
}

/** Global tag — purging this evicts the entire cache */
export function globalTag(): string {
    return "global";
}

// ─── Compound tag sets (eviction maps) ─────────────────────────────────────

export interface ReviewWriteContext {
    courseId: number | string;
    instructorId: number | string;
    subdeptMnemonic: string;
    deptId: number | string;
    /** Null when the review has no author account (e.g. review drive imports). */
    userId: string | null;
}

/**
 * The EXACT set of tags to purge when a review is created, deleted, or voted on.
 *
 * This is the precise eviction map:
 * - The course page (course:C)
 * - The instructor page (instructor:I)
 * - The course-instructor page (course-instructor:C:I)
 * - The subdepartment listing (subdept:MN)
 * - The department listing (dept:D)
 * - The author's "my reviews" page (user-reviews:U), if the review has an author
 * - Search results (search) — aggregates shown in results may change
 * - Browse pages (browse) — aggregates shown in listings may change
 */
export function tagsForReviewWrite(ctx: ReviewWriteContext): string[] {
    return [
        courseTag(ctx.courseId),
        instructorTag(ctx.instructorId),
        courseInstructorTag(ctx.courseId, ctx.instructorId),
        subdeptTag(ctx.subdeptMnemonic),
        deptTag(ctx.deptId),
        ...(ctx.userId === null ? [] : [userReviewsTag(ctx.userId)]),
        searchTag(),
        browseTag(),
    ];
}

/**
 * Tags to purge after a grade data import (batch job).
 * Course and instructor pages may show grade distributions.
 */
export function tagsForGradeImport(): string[] {
    return [globalTag()];
}

/**
 * Tags to purge after a course catalog import (batch job).
 * All course/instructor/browse/search data may change.
 */
export function tagsForCourseDataImport(): string[] {
    return [globalTag()];
}
